import { z } from 'zod'
import { coordinatesSchema, type Coordinates } from './location.js'
import { MUNICIPAL_API_BASE_URL } from './municipalArrivals.js'
import type { GeocodedLocation, TripLeg, TripMode, TripOption, TripPoint, TripQuery } from './planner.js'

// Planificador y buscador de direcciones de la Municipalidad, relevados del sitio oficial Cómo llego.
// Igual que los arribos, los pide el navegador: la API no les responde a los servidores en la nube
// y permite pedidos desde otras páginas (Access-Control-Allow-Origin: *).

// Cuántas cuadras como máximo se camina hasta una parada; es el valor que usa el sitio oficial.
const MAX_WALKING_BLOCKS = '8'
// Rosario no tiene horario de verano.
const ROSARIO_UTC_OFFSET = '-03:00'

/** El planificador oficial viaja en colectivo si no se le pasa modo. */
const MUNICIPAL_MODES: Record<TripMode, string | undefined> = {
  bus: undefined,
  walk: 'CAMINATA',
  bike: 'BICICLETA',
}

// shared no depende del navegador ni de Node, así que no tiene URLSearchParams: se arma a mano.
const toQueryString = (params: Record<string, string>) =>
  Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')

/** Dirección del planificador. La API llama x a la longitud e y a la latitud. */
export function getMunicipalTripUrl({ from, to, mode }: TripQuery) {
  const municipalMode = MUNICIPAL_MODES[mode]
  const query = toQueryString({
    ...(municipalMode && { modo: municipalMode }),
    xOrigen: String(from.lng),
    yOrigen: String(from.lat),
    xDestino: String(to.lng),
    yDestino: String(to.lat),
    cantCuadras: MAX_WALKING_BLOCKS,
    incluirBicicletasRentadas: 'false',
    usarCoordenadasWGS84: 'true',
  })
  return `${MUNICIPAL_API_BASE_URL}/geojson/comollego?${query}`
}

/** Busca direcciones ("Córdoba 1500"), esquinas ("Pellegrini y Moreno") y lugares conocidos. */
export const getMunicipalLocationsUrl = (text: string) =>
  `${MUNICIPAL_API_BASE_URL}/geojson/ubicaciones?${toQueryString({
    term: text,
    extendido: 'true',
    conOtrasLocalidades: 'false',
  })}`

/** Pasa un punto Gauss-Krüger a latitud y longitud. La barra final es obligatoria: sin ella responde 404. */
export const getMunicipalLatLngUrl = (x: number, y: number) =>
  `${MUNICIPAL_API_BASE_URL}/coordenadaLatLon/${x}/${y}/`

/** Punto GeoJSON con [longitud, latitud]. */
const rawPositionSchema = z.tuple([z.number(), z.number()])

const rawTripPointSchema = z.object({
  coordinates: rawPositionSchema,
  properties: z.object({ nombre: z.string(), parada: z.string().optional() }),
})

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
    linea: z
      .object({ id: z.string(), nombreEmpresa: z.string(), nombre: z.string(), color: z.string().optional() })
      .optional(),
  }),
})

const rawTripSchema = z.object({
  tramos: z.object({ features: z.array(rawTripLegSchema) }),
  duracion: z.number(),
  /** Hora local de Rosario sin zona horaria: "2026-11-30 19:05:20". */
  inicio: z.string(),
  fin: z.string(),
  distanciaTotal: z.number(),
  distanciaCaminata: z.number().default(0),
  cantidadTransbordos: z.number().default(0),
})

export const rawTripPlanSchema = z.object({ rutas: z.array(rawTripSchema).default([]) })

// Las calles sin altura vienen sin geometría: solo sirven los resultados que son un punto.
export const rawLocationsSchema = z.object({
  features: z.array(z.object({ geometry: z.unknown(), properties: z.object({ name: z.string() }) })),
})

/** Coordenadas Gauss-Krüger (la proyección local de Rosario), en metros. */
const gaussKrugerPointSchema = z.object({ type: z.literal('Point'), coordinates: rawPositionSchema })

export const rawLatLngSchema = z.object({ latitud: z.number(), longitud: z.number() })

export type RawTripPlan = z.infer<typeof rawTripPlanSchema>
export type RawLocations = z.infer<typeof rawLocationsSchema>
export type RawLatLng = z.infer<typeof rawLatLngSchema>
type RawTrip = z.infer<typeof rawTripSchema>
type RawTripLeg = z.infer<typeof rawTripLegSchema>
type RawTripPoint = z.infer<typeof rawTripPointSchema>

/** Resultado del buscador antes de convertir sus coordenadas. */
export interface GaussKrugerLocation {
  name: string
  x: number
  y: number
}

const LEG_MODES: Record<RawTripLeg['properties']['modo'], TripMode> = { 1: 'bus', 2: 'walk', 3: 'bike' }

const toCoordinates = ([lng, lat]: [number, number]): Coordinates => ({ lat, lng })

/** "2026-11-30 19:05:20" (hora de Rosario) a ISO 8601. */
const toIsoDate = (localDateTime: string) =>
  new Date(`${localDateTime.replace(' ', 'T')}${ROSARIO_UTC_OFFSET}`).toISOString()

const toTripPoint = ({ coordinates, properties }: RawTripPoint): TripPoint => ({
  name: properties.nombre,
  stopId: properties.parada,
  location: toCoordinates(coordinates),
})

function toTripLeg({ geometry, properties }: RawTripLeg): TripLeg {
  const { linea } = properties
  return {
    mode: LEG_MODES[properties.modo],
    from: toTripPoint(properties.desde),
    to: toTripPoint(properties.hasta),
    instructions: properties.guia,
    distanceMeters: Math.round(properties.distancia),
    durationSeconds: properties.duracion,
    line: linea && { id: linea.id, company: linea.nombreEmpresa, name: linea.nombre, color: linea.color },
    path: geometry.coordinates.map(toCoordinates),
  }
}

function toTripOption(raw: RawTrip): TripOption {
  const legs = raw.tramos.features.map(toTripLeg)
  return {
    lines: legs.flatMap(({ line }) => (line ? [line.name] : [])),
    durationSeconds: raw.duracion,
    distanceMeters: Math.round(raw.distanciaTotal),
    walkingMeters: Math.round(raw.distanciaCaminata),
    transfers: raw.cantidadTransbordos,
    departureTime: toIsoDate(raw.inicio),
    arrivalTime: toIsoDate(raw.fin),
    legs,
  }
}

/** Formas de hacer el viaje, de la más rápida a la más lenta. Puede no haber ninguna. */
export const toTripOptions = (raw: RawTripPlan): TripOption[] => raw.rutas.map(toTripOption)

/** Los resultados del buscador que son un punto, con el nombre sin espacios de más. */
export function toGaussKrugerLocations(raw: RawLocations): GaussKrugerLocation[] {
  return raw.features.flatMap(({ geometry, properties }) => {
    const point = gaussKrugerPointSchema.safeParse(geometry)
    if (!point.success) return []
    const [x, y] = point.data.coordinates
    return [{ name: properties.name.trim(), x, y }]
  })
}

/**
 * Arma el resultado con las coordenadas ya convertidas. Devuelve null si el punto cae fuera de
 * Rosario, así cualquier resultado sirve como origen o destino de un viaje.
 */
export function toGeocodedLocation(name: string, { latitud, longitud }: RawLatLng): GeocodedLocation | null {
  const location = { lat: latitud, lng: longitud }
  return coordinatesSchema.safeParse(location).success ? { name, location } : null
}
