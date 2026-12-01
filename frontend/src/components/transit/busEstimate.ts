import { pointAlongPath, projectOntoPath, type Arrival, type Coordinates, type LineRouteLeg, type RouteStop } from '@coleradar/shared'

/**
 * Velocidad promedio que se le supone a un colectivo en la ciudad, contando paradas y semáforos:
 * unos 15 km/h. Es una aproximación: en hora pico va más lento y de noche, más rápido.
 */
const AVERAGE_BUS_METERS_PER_MINUTE = 250

/**
 * approaching = viene hacia la parada (con su posición aproximada).
 * atTerminal = por los minutos que faltan, todavía no salió de la cabecera.
 * scheduled = el dato es el horario programado: sin seguimiento no hay de dónde estimar.
 */
export type BusEstimate =
  | { kind: 'approaching'; minutes: number; location: Coordinates; distanceMeters: number }
  | { kind: 'atTerminal'; minutes: number }
  | { kind: 'scheduled'; minutes: number }

/**
 * La API municipal no da la posición de los colectivos, pero sí cuántos minutos faltan. A la velocidad
 * promedio, eso equivale a una distancia: se retrocede esa distancia sobre el recorrido desde la parada.
 */
export function estimateBusPosition(arrival: Arrival, leg: LineRouteLeg, stop: RouteStop): BusEstimate {
  const { minutes } = arrival
  if (arrival.source !== 'realtime') return { kind: 'scheduled', minutes }

  const distanceMeters = minutes * AVERAGE_BUS_METERS_PER_MINUTE
  const busPositionMeters = projectOntoPath(stop.location, leg.path).positionMeters - distanceMeters
  if (busPositionMeters < 0) return { kind: 'atTerminal', minutes }

  const location = pointAlongPath(leg.path, busPositionMeters)
  return location ? { kind: 'approaching', minutes, location, distanceMeters } : { kind: 'scheduled', minutes }
}
