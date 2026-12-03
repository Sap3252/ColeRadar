import { z } from 'zod'
import type { Coordinates } from './location.js'

// Formas normalizadas que devuelve nuestro proxy /api/transit.
// La respuesta cruda de la API municipal se adapta a estas en el backend.

export interface Line {
  id: string
  /** Empresa que la opera, por ejemplo "MOVI" o "ROSARIO BUS". */
  company: string
  /** Nombre visible, por ejemplo "101 NEGRO" o "K". */
  name: string
  color?: string
}

/** Parada tal como aparece en el recorrido de una línea. */
export interface RouteStop {
  id: string
  /** Esquina, por ejemplo "JUNIN y IGUAZU". */
  name: string
  /** Ochava donde está la parada, por ejemplo "OCHAVA SO": distingue las paradas de una misma esquina. */
  description?: string
  location: Coordinates
}

export interface Stop extends RouteStop {
  /** Nombres de las líneas que pasan por la parada. */
  lines: string[]
}

export interface NearbyStop extends Stop {
  distanceMeters: number
}

/** outbound = ida, inbound = vuelta. */
export const ROUTE_DIRECTIONS = ['outbound', 'inbound'] as const
export type RouteDirection = (typeof ROUTE_DIRECTIONS)[number]

export interface LineRouteLeg {
  direction: RouteDirection
  path: Coordinates[]
  /** En el orden en que las recorre el colectivo. */
  stops: RouteStop[]
}

export interface LineRoute {
  line: Line
  legs: LineRouteLeg[]
}

/** realtime = tiempo real, scheduled = programado. */
export const ARRIVAL_SOURCES = ['realtime', 'scheduled'] as const
export type ArrivalSource = (typeof ARRIVAL_SOURCES)[number]

export interface Arrival {
  line: string
  destination?: string
  minutes: number
  /** Hora estimada de llegada en ISO 8601. */
  arrivalTime: string
  source: ArrivalSource
  /** Segundos de atraso (positivo) o adelanto (negativo) respecto del horario. */
  delaySeconds?: number
}

// RF-20, "¿Pasó el colectivo?": cuando una línea llega a 0 minutos, el usuario logueado vota si pasó.
// Con suficientes "no pasó", esa línea queda marcada como posible desvío en esa parada por un rato.

/** POST /api/transit/stops/:id/reports */
export const stopReportInputSchema = z.object({
  line: z.string().trim().min(1, 'Falta la línea').describe('Nombre de la línea, como en los arribos ("112 NEGRO")'),
  passed: z.boolean({ error: 'Falta decir si pasó (true) o no (false)' }),
})

export type StopReportInput = z.infer<typeof stopReportInputSchema>

/** Línea marcada como posible desvío en una parada. */
export interface PossibleDetour {
  line: string
  /** Hasta cuándo dura la marca, en ISO 8601, si los votos no la levantan antes. */
  until: string
}

/** Para el panel de avisos: cada marca activa con su parada, para que el admin decida si publica un aviso. */
export interface AdminPossibleDetour extends PossibleDetour {
  stop: { id: string; name: string }
}
