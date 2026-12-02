import { ROSARIO_TIME_ZONE, type TripMode } from '@coleradar/shared'
import { Bike, Bus, Footprints, type LucideIcon } from 'lucide-react'

const SECONDS_PER_MINUTE = 60
const MINUTES_PER_HOUR = 60
const METERS_PER_KILOMETER = 1000

export const TRIP_MODE_LABELS: Record<TripMode, string> = {
  bus: 'Colectivo',
  walk: 'Caminando',
  bike: 'Bici',
}

export const TRIP_MODE_ICONS: Record<TripMode, LucideIcon> = {
  bus: Bus,
  walk: Footprints,
  bike: Bike,
}

// Los horarios son de Rosario aunque el navegador esté en otra zona horaria.
const timeFormatter = new Intl.DateTimeFormat('es-AR', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
  timeZone: ROSARIO_TIME_ZONE,
})

const kilometersFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

/** "19:21" */
export const formatTime = (isoDate: string) => timeFormatter.format(new Date(isoDate))

/** "16 min" o "1 h 17 min". Nunca muestra 0 minutos. */
export function formatDuration(seconds: number) {
  const totalMinutes = Math.max(1, Math.round(seconds / SECONDS_PER_MINUTE))
  if (totalMinutes < MINUTES_PER_HOUR) return `${totalMinutes} min`

  const hours = Math.floor(totalMinutes / MINUTES_PER_HOUR)
  const minutes = totalMinutes % MINUTES_PER_HOUR
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`
}

/** "450 m" o "2,6 km". */
export function formatDistance(meters: number) {
  if (meters < METERS_PER_KILOMETER) return `${Math.round(meters)} m`
  return `${kilometersFormatter.format(meters / METERS_PER_KILOMETER)} km`
}
