import type { Coordinates } from './location.js'

// Cálculos sobre un recorrido (una lista de puntos). Los usan el backend, para ordenar las paradas de
// cada línea, y el navegador, para estimar dónde viene un colectivo.

const EARTH_RADIUS_METERS = 6_371_000
const ROSARIO_LATITUDE = -32.95
const METERS_PER_DEGREE = (Math.PI / 180) * EARTH_RADIUS_METERS
const METERS_PER_DEGREE_LNG = METERS_PER_DEGREE * Math.cos((ROSARIO_LATITUDE * Math.PI) / 180)

type Point = [x: number, y: number]

export interface PathProjection {
  /** Distancia del punto al recorrido. */
  distanceMeters: number
  /** Metros desde el inicio del recorrido hasta el lugar del recorrido más cercano al punto. */
  positionMeters: number
  /** Si el punto queda a la derecha del sentido de marcha. */
  isOnRightSide: boolean
}

/** Plano en metros alrededor de Rosario: a escala de una ciudad, la curvatura de la Tierra no importa. */
const toMeters = ({ lat, lng }: Coordinates): Point => [lng * METERS_PER_DEGREE_LNG, lat * METERS_PER_DEGREE]
const toCoordinates = ([x, y]: Point): Coordinates => ({ lat: y / METERS_PER_DEGREE, lng: x / METERS_PER_DEGREE_LNG })

/** Ubica un punto (por ejemplo, una parada) sobre el recorrido. */
export function projectOntoPath(location: Coordinates, path: Coordinates[]): PathProjection {
  const [px, py] = toMeters(location)
  let best: PathProjection = { distanceMeters: Infinity, positionMeters: 0, isOnRightSide: false }
  let traveledMeters = 0

  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = toMeters(path[i])
    const [bx, by] = toMeters(path[i + 1])
    const dx = bx - ax
    const dy = by - ay
    const segmentLength = Math.hypot(dx, dy)
    if (segmentLength === 0) continue

    // Punto del tramo más cercano (t va de 0 = inicio del tramo a 1 = final).
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / segmentLength ** 2))
    const distance = Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
    if (distance < best.distanceMeters) {
      // Producto vectorial: negativo si el punto queda a la derecha del sentido del tramo.
      const cross = dx * (py - ay) - dy * (px - ax)
      best = { distanceMeters: distance, positionMeters: traveledMeters + t * segmentLength, isOnRightSide: cross < 0 }
    }
    traveledMeters += segmentLength
  }
  return best
}

/** El punto que está a tantos metros del inicio del recorrido (el inverso de positionMeters). */
export function pointAlongPath(path: Coordinates[], positionMeters: number): Coordinates | null {
  if (path.length === 0) return null
  let traveledMeters = 0

  for (let i = 0; i < path.length - 1; i++) {
    const a = toMeters(path[i])
    const b = toMeters(path[i + 1])
    const segmentLength = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (traveledMeters + segmentLength >= positionMeters) {
      const t = segmentLength === 0 ? 0 : (positionMeters - traveledMeters) / segmentLength
      return toCoordinates([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
    traveledMeters += segmentLength
  }
  return path[path.length - 1]
}
