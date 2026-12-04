import type { TripMode, TripOption } from '@coleradar/shared'
import { ChevronDown } from 'lucide-react'
import { SURFACE } from '@/components/layout/surfaces'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { formatDistance, formatDuration, formatTime, TRIP_MODE_ICONS, TRIP_MODE_LABELS } from './tripFormat'
import { TripSteps } from './TripSteps'

interface TripOptionCardProps {
  trip: TripOption
  mode: TripMode
  isSelected: boolean
  onSelect: () => void
}

function describeTransfers(transfers: number) {
  if (transfers === 0) return 'sin transbordos'
  return transfers === 1 ? '1 transbordo' : `${transfers} transbordos`
}

export function TripOptionCard({ trip, mode, isSelected, onSelect }: TripOptionCardProps) {
  const Icon = TRIP_MODE_ICONS[mode]
  const isByBus = trip.lines.length > 0
  const summary = [
    `Llegás ${formatTime(trip.arrivalTime)}`,
    mode !== 'walk' && `${formatDistance(trip.walkingMeters)} a pie`,
    isByBus && describeTransfers(trip.transfers),
  ].filter(Boolean)

  return (
    <article className={cn(SURFACE, 'transition-colors', isSelected && 'ring-2 ring-primary')}>
      <button
        type="button"
        onClick={onSelect}
        aria-expanded={isSelected}
        className="flex w-full items-center gap-3 rounded-xl p-4 text-left hover:bg-muted/50"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Icon className="size-4" aria-hidden />
            {isByBus ? (
              trip.lines.map((line, index) => (
                <Badge key={index} variant="secondary">
                  {line}
                </Badge>
              ))
            ) : (
              <span className="font-medium">{TRIP_MODE_LABELS[mode]}</span>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{summary.join(' · ')}</p>
        </div>
        <span className="font-semibold whitespace-nowrap">{formatDuration(trip.durationSeconds)}</span>
        <ChevronDown
          className={cn('size-4 shrink-0 transition-transform', isSelected && 'rotate-180')}
          aria-hidden
        />
      </button>
      {isSelected && (
        <div className="border-t p-4">
          <TripSteps legs={trip.legs} />
        </div>
      )}
    </article>
  )
}
