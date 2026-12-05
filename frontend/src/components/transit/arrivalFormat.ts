import type { Arrival } from '@coleradar/shared'
import { formatTime } from '@/components/planner/tripFormat'

const SECONDS_PER_MINUTE = 60
const MINUTES_PER_HOUR = 60

interface HoursAndMinutes {
  hours: number
  minutes: number
}

/** Las esperas de una hora o más se muestran como "1 h 5 min": 65 pasa a { hours: 1, minutes: 5 }. */
export function splitHours(totalMinutes: number): HoursAndMinutes | null {
  if (totalMinutes < MINUTES_PER_HOUR) return null
  return { hours: Math.floor(totalMinutes / MINUTES_PER_HOUR), minutes: totalMinutes % MINUTES_PER_HOUR }
}

/** "3 min atrasado" o "2 min adelantado"; nada si va en horario o el dato es programado. */
function describeDelay({ source, delaySeconds }: Arrival): string | null {
  if (source !== 'realtime' || !delaySeconds) return null
  const minutes = Math.round(Math.abs(delaySeconds) / SECONDS_PER_MINUTE)
  if (minutes === 0) return null
  return `${minutes} min ${delaySeconds > 0 ? 'atrasado' : 'adelantado'}`
}

interface ArrivalDetailOptions {
  /** El panel dice "en tiempo real" al lado de su punto; en el radar el punto ámbar ya lo indica. */
  mentionsRealtime: boolean
}

function describeSource({ source }: Arrival, { mentionsRealtime }: ArrivalDetailOptions): string | null {
  if (source === 'scheduled') return 'programado'
  return mentionsRealtime ? 'en tiempo real' : null
}

/** "16:26, en tiempo real, 2 min atrasado" en el panel, "16:26, 2 min atrasado" en el radar, o "16:31, programado". */
export function describeArrivalDetail(arrival: Arrival, options: ArrivalDetailOptions): string {
  const parts = [formatTime(arrival.arrivalTime), describeSource(arrival, options), describeDelay(arrival)]
  return parts.filter(Boolean).join(', ')
}

/** Para los lectores de pantalla: "llegando", "en 4 minutos" o "en 1 hora y 5 minutos". */
export function describeWaitForScreenReader(totalMinutes: number): string {
  if (totalMinutes === 0) return 'llegando'
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`
  const long = splitHours(totalMinutes)
  if (!long) return `en ${plural(totalMinutes, 'minuto')}`
  if (long.minutes === 0) return `en ${plural(long.hours, 'hora')}`
  return `en ${plural(long.hours, 'hora')} y ${plural(long.minutes, 'minuto')}`
}
