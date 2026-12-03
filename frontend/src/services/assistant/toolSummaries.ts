import {
  MAX_ARRIVAL_TOOL_RESULTS,
  MAX_TRIP_TOOL_OPTIONS,
  type Arrival,
  type ArrivalSource,
  type GeocodedLocation,
  type PossibleDetour,
  type TripLeg,
  type TripOption,
  type TripPoint,
} from '@coleradar/shared'
import { formatDistance, formatDuration, formatTime } from '@/components/planner/tripFormat'

// Lo que se le devuelve a Claude: solo lo que necesita para responder, ya en palabras y con los horarios
// de Rosario. Los recorridos del mapa quedan afuera porque son cientos de puntos que gastan tokens.

export const summarizeLocations = (locations: GeocodedLocation[]) => ({
  results: locations.map(({ name, location }) => ({ name, ...location })),
})

/** "la parada 1234 (Oroño y Pellegrini)", o solo el nombre si no es una parada. */
const describePoint = ({ name, stopId }: TripPoint) => (stopId ? `la parada ${stopId} (${name})` : name)

/** "Tomar la línea 120 en la parada 1234 (…) y bajarse en la parada 5678 (…) (12 min)" */
function describeLeg({ mode, from, to, line, distanceMeters, durationSeconds }: TripLeg) {
  const duration = formatDuration(durationSeconds)
  if (line) return `Tomar la línea ${line.name} en ${describePoint(from)} y bajarse en ${describePoint(to)} (${duration})`

  const verb = mode === 'bike' ? 'Ir en bici' : 'Caminar'
  return `${verb} ${formatDistance(distanceMeters)} hasta ${describePoint(to)} (${duration})`
}

const summarizeTripOption = (option: TripOption) => ({
  lines: option.lines,
  duration: formatDuration(option.durationSeconds),
  departure: formatTime(option.departureTime),
  arrival: formatTime(option.arrivalTime),
  walking: formatDistance(option.walkingMeters),
  transfers: option.transfers,
  steps: option.legs.map(describeLeg),
})

export const summarizeTripOptions = (options: TripOption[]) => ({
  options: options.slice(0, MAX_TRIP_TOOL_OPTIONS).map(summarizeTripOption),
})

const ARRIVAL_SOURCE_LABELS: Record<ArrivalSource, string> = {
  realtime: 'tiempo real',
  scheduled: 'programado',
}

const summarizeArrival = ({ line, minutes, arrivalTime, source }: Arrival) => ({
  line,
  minutes,
  time: formatTime(arrivalTime),
  source: ARRIVAL_SOURCE_LABELS[source],
})

interface StopArrivalsData {
  arrivals: Arrival[]
  possibleDetours: PossibleDetour[]
}

/**
 * Los próximos arribos, solo de esa línea si se indicó; total dice cuántos había antes de recortar. Las
 * líneas marcadas como posible desvío (RF-20) van aparte y sin sus arribos, igual que en la pantalla.
 */
export function summarizeArrivals({ arrivals, possibleDetours }: StopArrivalsData, line?: string) {
  const isRequested = (arrivalLine: string) => !line || arrivalLine === line
  const detours = possibleDetours.filter((detour) => isRequested(detour.line))
  const detouredLines = new Set(detours.map((detour) => detour.line))
  const forLine = arrivals.filter((arrival) => isRequested(arrival.line) && !detouredLines.has(arrival.line))
  return {
    total: forLine.length,
    results: forLine.slice(0, MAX_ARRIVAL_TOOL_RESULTS).map(summarizeArrival),
    possibleDetours: detours.map((detour) => ({ line: detour.line, until: formatTime(detour.until) })),
  }
}
