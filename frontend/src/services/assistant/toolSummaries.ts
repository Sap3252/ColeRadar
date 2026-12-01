import { MAX_TRIP_TOOL_OPTIONS, type GeocodedLocation, type TripLeg, type TripOption, type TripPoint } from '@coleradar/shared'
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
