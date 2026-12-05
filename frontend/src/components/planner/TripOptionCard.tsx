import type { TripMode, TripOption } from '@coleradar/shared'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { SURFACE } from '@/components/layout/surfaces'
import { LineBadge } from '@/components/transit/LineBadge'
import { cn } from '@/lib/utils'
import { formatDistance, formatDuration, formatTime, TRIP_MODE_ICONS, TRIP_MODE_LABELS } from './tripFormat'
import { TripSteps } from './TripSteps'

interface TripOptionCardProps {
  trip: TripOption
  mode: TripMode
  originLabel: string
  destinationLabel: string
  isSelected: boolean
  onSelect: () => void
}

function describeTransfers(transfers: number) {
  if (transfers === 0) return 'sin transbordos'
  return transfers === 1 ? '1 transbordo' : `${transfers} transbordos`
}

/** Las líneas que toma, en orden, con su color. Si un tramo no trae la línea, queda su nombre. */
function getTripLines({ legs, lines }: TripOption) {
  return legs
    .filter((leg) => leg.mode === 'bus')
    .map((leg, index) => ({ name: leg.line?.name ?? lines[index], color: leg.line?.color }))
}

/** Los carteles de las líneas, con una flecha entre una y otra cuando hay que hacer transbordo. */
function TripLines({ trip }: { trip: TripOption }) {
  return (
    <div className="flex flex-wrap items-center gap-1">
      {getTripLines(trip).map((line, index) => (
        <Fragment key={index}>
          {index > 0 && (
            <>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              <span className="sr-only">, después el </span>
            </>
          )}
          <LineBadge name={line.name} color={line.color} />
        </Fragment>
      ))}
    </div>
  )
}

export function TripOptionCard({ trip, mode, originLabel, destinationLabel, isSelected, onSelect }: TripOptionCardProps) {
  const Icon = TRIP_MODE_ICONS[mode]
  const isByBus = trip.lines.length > 0
  const summary = [
    `Llegás ${formatTime(trip.arrivalTime)}`,
    mode !== 'walk' && `${formatDistance(trip.walkingMeters)} a pie`,
    isByBus && describeTransfers(trip.transfers),
  ].filter(Boolean)

  return (
    <article className={cn(SURFACE, isSelected && 'ring-2 ring-primary')}>
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={isSelected}
        className="flex w-full items-center gap-3 rounded-xl p-4 text-left hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          {isByBus ? (
            <TripLines trip={trip} />
          ) : (
            <p className="flex items-center gap-2 font-heading text-xl font-bold">
              <Icon className="size-5" aria-hidden />
              {TRIP_MODE_LABELS[mode]}
            </p>
          )}
          <p className="text-sm text-muted-foreground tabular-nums">{summary.join(', ')}</p>
        </div>
        <span className="font-heading text-2xl font-bold whitespace-nowrap tabular-nums">
          {formatDuration(trip.durationSeconds)}
        </span>
        <ChevronDown
          className={cn('size-4 shrink-0 text-muted-foreground transition-transform', isSelected && 'rotate-180')}
          aria-hidden
        />
      </button>
      {isSelected && (
        <div className="border-t px-4 pt-4 pb-3">
          <TripSteps trip={trip} originLabel={originLabel} destinationLabel={destinationLabel} />
        </div>
      )}
    </article>
  )
}
