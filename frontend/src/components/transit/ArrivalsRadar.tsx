import type { Arrival, PossibleDetour } from '@coleradar/shared'
import { RotateCw } from 'lucide-react'
import { formatTime } from '@/components/planner/tripFormat'
import { SURFACE } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Button } from '@/components/ui/button'
import { useLineByName } from '@/hooks/useLineByName'
import { cn } from '@/lib/utils'
import { DetouredLineItem } from './DetouredLineItem'
import { RADAR_GRID, RADAR_RANGE_MINUTES } from './radarLayout'
import { RadarArrivalItem } from './RadarArrivalItem'

interface RefreshButtonProps {
  updatedAt?: number
  isFetching: boolean
  onRefresh: () => void
}

function RefreshButton({ updatedAt, isFetching, onRefresh }: RefreshButtonProps) {
  const time = updatedAt ? formatTime(new Date(updatedAt).toISOString()) : null
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={onRefresh}
      disabled={isFetching}
      aria-label={time ? `Actualizar. Actualizado a las ${time}` : 'Actualizar'}
      className="text-muted-foreground tabular-nums"
    >
      <RotateCw className={cn('size-4', isFetching && 'animate-spin motion-reduce:animate-none')} aria-hidden />
      {time}
    </Button>
  )
}

/** Debajo de la cabecera: dónde está la parada y cuántos minutos marca cada parte del riel. */
function RadarScale() {
  return (
    <div aria-hidden className={cn(RADAR_GRID, 'text-xs text-muted-foreground')}>
      <div className="relative col-start-2">
        <span>Parada</span>
        <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{RADAR_RANGE_MINUTES / 2} min</span>
      </div>
      {/* En el celular el riel es angosto: este texto termina al final de la fila y ocupa lo que le falte
          del riel, en lugar de pisarse con "10 min". */}
      <div className="flex justify-end whitespace-nowrap">{RADAR_RANGE_MINUTES} min o más</div>
    </div>
  )
}

interface ArrivalsRadarProps extends RefreshButtonProps {
  arrivals: Arrival[]
  possibleDetours: PossibleDetour[]
  stopId: string
  canReportPassage: boolean
}

/** Radar "Después": cada colectivo es un punto que se acerca a la parada. */
export function ArrivalsRadar({ arrivals, possibleDetours, stopId, canReportPassage, ...refresh }: ArrivalsRadarProps) {
  const lineByName = useLineByName()

  return (
    <section aria-labelledby="radar-title" className={cn(SURFACE, 'overflow-hidden px-4 pt-3 pb-1')}>
      <div className="flex items-center justify-between gap-2">
        <h2 id="radar-title" className={SECTION_TITLE}>
          Después
        </h2>
        <RefreshButton {...refresh} />
      </div>
      <RadarScale />
      <ul className="mt-1 divide-y">
        {possibleDetours.map((detour) => (
          <DetouredLineItem key={detour.line} detour={detour} color={lineByName.get(detour.line)?.color} />
        ))}
        {arrivals.map((arrival, index) => (
          // Una línea puede tener varios arribos: el índice desempata los del mismo minuto.
          <RadarArrivalItem
            key={`${arrival.line}-${arrival.minutes}-${index}`}
            arrival={arrival}
            line={lineByName.get(arrival.line)}
            stopId={stopId}
            canReportPassage={canReportPassage}
          />
        ))}
      </ul>
    </section>
  )
}
