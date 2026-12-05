import type { Arrival, PossibleDetour } from '@coleradar/shared'
import { RotateCw } from 'lucide-react'
import type { ReactNode } from 'react'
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

// Cada marca de la escala apunta con una rayita al centro del punto que representa: la parada (16 px,
// centro a 8 px del comienzo), un colectivo a 10 minutos (la mitad) y uno a 20 o más (22 px, centro a
// 11 px del final).
const SCALE_MARK_POSITIONS = {
  start: { mark: 'left-0 items-start', tick: 'ml-[7.5px]' },
  middle: { mark: 'left-1/2 -translate-x-1/2 items-center', tick: '' },
  end: { mark: 'right-0 items-end', tick: 'mr-[10.5px]' },
}

interface ScaleMarkProps {
  position: keyof typeof SCALE_MARK_POSITIONS
  children: ReactNode
}

function ScaleMark({ position, children }: ScaleMarkProps) {
  const classes = SCALE_MARK_POSITIONS[position]
  return (
    <div className={cn('absolute top-0 flex flex-col gap-0.5 whitespace-nowrap', classes.mark)}>
      <span>{children}</span>
      <span className={cn('h-1.5 w-px bg-muted-foreground/60', classes.tick)} />
    </div>
  )
}

/** Debajo de la cabecera: dónde está la parada y cuántos minutos faltan en cada parte del riel. */
function RadarScale() {
  return (
    <div aria-hidden className={cn(RADAR_GRID, 'text-xs text-muted-foreground')}>
      <div className="relative col-start-2 h-6">
        <ScaleMark position="start">Parada</ScaleMark>
        <ScaleMark position="middle">{RADAR_RANGE_MINUTES / 2} min</ScaleMark>
        <ScaleMark position="end">
          {/* En el celular el riel es angosto y "o más" se pisaría con "10 min". */}
          {RADAR_RANGE_MINUTES} min<span className="hidden sm:inline"> o más</span>
        </ScaleMark>
      </div>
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
