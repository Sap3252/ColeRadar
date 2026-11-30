import { z } from 'zod';
import { env } from '../../config/env.js';
import { HttpError } from '../../utils/HttpError.js';

// API interna de la Municipalidad, la misma que usa ¿Cuándo llega? No requiere clave ni está documentada:
// los endpoints se relevaron del sitio oficial Cómo llego. La dirección sale del .env (ver env.ts).
const BASE_URL = env.MUNICIPAL_API_URL;
const REQUEST_TIMEOUT_MS = 8_000;
// La API agrupa todo bajo la empresa 1, aunque cada línea la opere MOVI o Rosario Bus.
const COMPANY_ID = '1';
const WGS84 = { usarCoordenadasWGS84: 'true' };

const UNAVAILABLE_MESSAGE =
  'El servicio de transporte de la Municipalidad no responde. Probá de nuevo en unos minutos.';

export const rawLineSchema = z.object({
  id: z.string(),
  nombreEmpresa: z.string(),
  nombre: z.string(),
  color: z.string().optional(),
});

const rawStopSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  descripcion: z.string().optional(),
  latitud: z.number(),
  longitud: z.number(),
});

/** Recorrido de ida o de vuelta: GeoJSON MultiLineString con puntos [longitud, latitud]. */
const rawPathSchema = z.object({
  coordinates: z.array(z.array(z.tuple([z.number(), z.number()]))),
});

const rawLineDetailSchema = rawLineSchema.extend({
  paradas: z.array(rawStopSchema),
  geojsonIda: rawPathSchema.nullable().optional(),
  geojsonVuelta: rawPathSchema.nullable().optional(),
});

const rawStopDetailSchema = rawStopSchema.extend({
  lineas: z.array(rawLineSchema).default([]),
});

const rawArrivalsSchema = z.array(
  z.object({
    linea: rawLineSchema,
    arribos: z.array(
      z.object({
        arriboEnMinutos: z.number(),
        tipo: z.string(),
        // Llega como texto ("-203"): segundos de adelanto o atraso respecto del horario.
        desvioHorario: z.coerce.number().optional(),
      }),
    ),
  }),
);

export type RawLine = z.infer<typeof rawLineSchema>;
export type RawStop = z.infer<typeof rawStopSchema>;
export type RawLineDetail = z.infer<typeof rawLineDetailSchema>;
export type RawStopDetail = z.infer<typeof rawStopDetailSchema>;
export type RawArrivals = z.infer<typeof rawArrivalsSchema>;

/**
 * Pide una ruta de la API y valida la respuesta. Para un id que no existe, la API responde 200 con
 * el cuerpo vacío: en ese caso devuelve null. Si la API no responde, falla o cambió el formato de
 * los datos, tira un 503.
 */
export async function request<T>(path: string, schema: z.ZodType<T>, params: Record<string, string> = {}): Promise<T | null> {
  const url = `${BASE_URL}${path}?${new URLSearchParams(params)}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    if (!response.ok) throw new Error(`La API municipal respondió ${response.status} en ${path}`);

    const body = await response.text();
    if (body.trim() === '') return null;
    return schema.parse(JSON.parse(body));
  } catch (error) {
    console.error('Falló la API municipal:', error);
    throw new HttpError(503, UNAVAILABLE_MESSAGE);
  }
}

export async function fetchLines(): Promise<RawLine[]> {
  return (await request('/lineas', z.array(rawLineSchema), { nombre: 'all' })) ?? [];
}

export function fetchLineDetail(lineId: string): Promise<RawLineDetail | null> {
  return request(`/linea/${COMPANY_ID}/${lineId}`, rawLineDetailSchema, {
    conGeometria: 'true',
    conParadas: 'true',
    ...WGS84,
  });
}

export function fetchStopDetail(stopId: string): Promise<RawStopDetail | null> {
  return request(`/parada/${COMPANY_ID}/${stopId}`, rawStopDetailSchema, { incluirLineas: 'true', ...WGS84 });
}

export async function fetchArrivals(stopId: string): Promise<RawArrivals> {
  return (await request('/cuandollega', rawArrivalsSchema, { parada: stopId })) ?? [];
}
