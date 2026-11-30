import type { Coordinates, TripMode } from '@coleradar/shared';
import { z } from 'zod';
import { rawLineSchema, request } from './municipalApi.js';

// Endpoints del planificador de la Municipalidad, relevados del sitio oficial Cómo llego.

// Cuántas cuadras como máximo se camina hasta una parada; es el valor que usa el sitio oficial.
const MAX_WALKING_BLOCKS = '8';

/** El planificador oficial viaja en colectivo si no se le pasa modo. */
const MUNICIPAL_MODES: Record<TripMode, string | undefined> = {
  bus: undefined,
  walk: 'CAMINATA',
  bike: 'BICICLETA',
};

/** Punto GeoJSON con [longitud, latitud]. */
const rawPositionSchema = z.tuple([z.number(), z.number()]);

const rawTripPointSchema = z.object({
  coordinates: rawPositionSchema,
  properties: z.object({ nombre: z.string(), parada: z.string().optional() }),
});

const rawTripLegSchema = z.object({
  geometry: z.object({ coordinates: z.array(rawPositionSchema) }),
  properties: z.object({
    /** 1 = colectivo, 2 = caminata, 3 = bicicleta. */
    modo: z.literal([1, 2, 3]),
    desde: rawTripPointSchema,
    hasta: rawTripPointSchema,
    guia: z.array(z.string()).default([]),
    distancia: z.number(),
    duracion: z.number(),
    linea: rawLineSchema.optional(),
  }),
});

const rawTripSchema = z.object({
  tramos: z.object({ features: z.array(rawTripLegSchema) }),
  duracion: z.number(),
  /** Hora local de Rosario sin zona horaria: "2026-11-30 19:05:20". */
  inicio: z.string(),
  fin: z.string(),
  distanciaTotal: z.number(),
  distanciaCaminata: z.number().default(0),
  cantidadTransbordos: z.number().default(0),
});

const rawTripPlanSchema = z.object({ rutas: z.array(rawTripSchema).default([]) });

// Las calles sin altura vienen sin geometría: solo sirven los resultados que son un punto.
const rawLocationsSchema = z.object({
  features: z.array(z.object({ geometry: z.unknown(), properties: z.object({ name: z.string() }) })),
});

/** Coordenadas Gauss-Krüger (la proyección local de Rosario), en metros. */
const gaussKrugerPointSchema = z.object({ type: z.literal('Point'), coordinates: rawPositionSchema });

const rawLatLngSchema = z.object({ latitud: z.number(), longitud: z.number() });

export type RawTrip = z.infer<typeof rawTripSchema>;
export type RawTripLeg = z.infer<typeof rawTripLegSchema>;
export type RawTripPoint = z.infer<typeof rawTripPointSchema>;

export interface RawLocation {
  name: string;
  x: number;
  y: number;
}

/** Opciones de viaje de un punto a otro, de la más rápida a la más lenta. */
export async function fetchTripPlan(from: Coordinates, to: Coordinates, mode: TripMode): Promise<RawTrip[]> {
  const municipalMode = MUNICIPAL_MODES[mode];
  const plan = await request('/geojson/comollego', rawTripPlanSchema, {
    ...(municipalMode && { modo: municipalMode }),
    xOrigen: String(from.lng),
    yOrigen: String(from.lat),
    xDestino: String(to.lng),
    yDestino: String(to.lat),
    cantCuadras: MAX_WALKING_BLOCKS,
    incluirBicicletasRentadas: 'false',
    usarCoordenadasWGS84: 'true',
  });
  return plan?.rutas ?? [];
}

/**
 * Busca direcciones ("Córdoba 1500"), esquinas ("Pellegrini y Moreno") y lugares conocidos.
 * Este endpoint ignora usarCoordenadasWGS84: las coordenadas llegan en Gauss-Krüger.
 */
export async function searchLocations(term: string): Promise<RawLocation[]> {
  const raw = await request('/geojson/ubicaciones', rawLocationsSchema, {
    term,
    extendido: 'true',
    conOtrasLocalidades: 'false',
  });
  return (raw?.features ?? []).flatMap(({ geometry, properties }) => {
    const point = gaussKrugerPointSchema.safeParse(geometry);
    if (!point.success) return [];
    const [x, y] = point.data.coordinates;
    return [{ name: properties.name.trim(), x, y }];
  });
}

/** Pasa un punto Gauss-Krüger a latitud y longitud. */
export async function convertToLatLng(x: number, y: number): Promise<Coordinates | null> {
  // La barra final es obligatoria: sin ella la API responde 404.
  const raw = await request(`/coordenadaLatLon/${x}/${y}/`, rawLatLngSchema);
  return raw && { lat: raw.latitud, lng: raw.longitud };
}
