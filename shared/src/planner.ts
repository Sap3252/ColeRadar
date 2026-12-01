import type { Coordinates } from './location.js'
import type { Line } from './transit.js'

// Planificador "Cómo llego": se apoya en el de la Municipalidad (ver municipalPlanner.ts).

/** bus = colectivo, walk = caminando, bike = en bicicleta. */
export const TRIP_MODES = ['bus', 'walk', 'bike'] as const
export type TripMode = (typeof TRIP_MODES)[number]
export const DEFAULT_TRIP_MODE: TripMode = 'bus'

/** Con menos letras la búsqueda de direcciones devuelve demasiado. */
export const MIN_GEOCODE_LENGTH = 3

/** Cada resultado necesita otra consulta para convertir sus coordenadas: se limitan. */
export const MAX_GEOCODE_RESULTS = 5

/** Un viaje a planificar: de dónde, a dónde y cómo. */
export interface TripQuery {
  from: Coordinates
  to: Coordinates
  mode: TripMode
}

/** Dirección, esquina o lugar conocido de Rosario con sus coordenadas. */
export interface GeocodedLocation {
  /** Como lo escribe la Municipalidad, por ejemplo "PELLEGRINI CARLOS y MORENO MARIANO". */
  name: string
  location: Coordinates
}

/** Dónde empieza o termina un tramo. Si es una parada, trae su número. */
export interface TripPoint {
  name: string
  stopId?: string
  location: Coordinates
}

export interface TripLeg {
  mode: TripMode
  from: TripPoint
  to: TripPoint
  /** Indicaciones paso a paso, como "Caminar por Presidente Roca 68 mts. en dirección norte". */
  instructions: string[]
  distanceMeters: number
  durationSeconds: number
  /** Solo en los tramos en colectivo. */
  line?: Line
  path: Coordinates[]
}

/** Una de las formas de hacer el viaje. */
export interface TripOption {
  /** Líneas que toma, en orden. Vacío si el viaje es caminando o en bicicleta. */
  lines: string[]
  durationSeconds: number
  distanceMeters: number
  walkingMeters: number
  transfers: number
  /** Salida y llegada estimadas en ISO 8601. */
  departureTime: string
  arrivalTime: string
  legs: TripLeg[]
}
