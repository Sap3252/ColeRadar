import type { Arrival, Line } from '@coleradar/shared'
import { cn } from '@/lib/utils'
import { describeArrivalDetail, describeWaitForScreenReader, splitHours } from './arrivalFormat'
import { LineBadge } from './LineBadge'
import { LineRouteLink } from './LineRouteLink'
import { PassageQuestion } from './PassageQuestion'
import { RADAR_GRID, RADAR_RANGE_MINUTES, RADAR_ROW } from './radarLayout'

// Los dos puntos llevan borde blanco y un anillo, para que se despeguen del riel.
const STOP_DOT = 'size-4 border-3 border-white bg-asphalt ring-2 ring-asphalt'
const REALTIME_BUS_DOT = 'border-3 border-white bg-signal ring-2 ring-asphalt'
const SCHEDULED_BUS_DOT = 'bg-white ring-2 ring-input'

/** El riel con la parada al comienzo y el colectivo acercándose: más cerca del comienzo, menos falta. */
function RadarRail({ minutes, isRealtime }: { minutes: number; isRealtime: boolean }) {
  const position = Math.min(minutes, RADAR_RANGE_MINUTES) / RADAR_RANGE_MINUTES
  return (
    <div aria-hidden className="relative h-5.5">
      <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-border" />
      <div className={cn('absolute top-1/2 left-0 -translate-y-1/2 rounded-full', STOP_DOT)} />
      <div
        className={cn(
          'absolute top-1/2 size-5.5 -translate-y-1/2 rounded-full',
          isRealtime ? REALTIME_BUS_DOT : SCHEDULED_BUS_DOT,
        )}
        // El punto no se pasa del final del riel: se ubica dentro del ancho que le queda.
        style={{ left: `calc((100% - 1.375rem) * ${position})` }}
      />
    </div>
  )
}

/** "6 min", "Llegando" o "1 h 5", alineado a la derecha. */
function RadarWait({ minutes }: { minutes: number }) {
  // "Llegando" va más chico que las horas para entrar en la columna de 56 px.
  if (minutes === 0) return <span className="text-base font-bold">Llegando</span>

  const long = splitHours(minutes)
  if (long) {
    const text = long.minutes === 0 ? `${long.hours} h` : `${long.hours} h ${long.minutes}`
    return <span className="text-xl font-bold">{text}</span>
  }
  return (
    <span>
      <span className="text-3xl font-bold">{minutes}</span> <span className="text-base font-semibold">min</span>
    </span>
  )
}

interface RadarArrivalItemProps {
  arrival: Arrival
  line?: Line
  stopId: string
  /** Solo los logueados pueden avisar si pasó el colectivo (RF-20). */
  canReportPassage: boolean
}

export function RadarArrivalItem({ arrival, line, stopId, canReportPassage }: RadarArrivalItemProps) {
  const detail = describeArrivalDetail(arrival, { mentionsRealtime: false })
  // La pregunta va fuera de la fila porque la fila es un enlace, y un botón no puede ir dentro de otro
  // elemento que se toca.
  const canAskPassage = canReportPassage && arrival.minutes === 0

  return (
    <li>
      <LineRouteLink
        line={line}
        stopId={stopId}
        label={`${arrival.line}, ${describeWaitForScreenReader(arrival.minutes)}, ${detail}. Ver su recorrido`}
        className={cn(
          RADAR_GRID,
          RADAR_ROW,
          'items-center gap-y-0.5 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
        )}
      >
        <LineBadge name={arrival.line} color={line?.color} size="md" className="row-span-2" />
        <RadarRail minutes={arrival.minutes} isRealtime={arrival.source === 'realtime'} />
        <p className="text-right font-heading leading-none tabular-nums">
          <RadarWait minutes={arrival.minutes} />
        </p>
        <p className="col-span-2 text-xs text-muted-foreground tabular-nums">{detail}</p>
      </LineRouteLink>
      {canAskPassage && <PassageQuestion stopId={stopId} line={arrival.line} className="pb-3" />}
    </li>
  )
}
