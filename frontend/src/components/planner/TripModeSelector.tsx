import { TRIP_MODES, type TripMode } from '@coleradar/shared'
import { Button } from '@/components/ui/button'
import { TRIP_MODE_ICONS, TRIP_MODE_LABELS } from './tripFormat'

interface TripModeSelectorProps {
  mode: TripMode
  onModeChange: (mode: TripMode) => void
}

export function TripModeSelector({ mode, onModeChange }: TripModeSelectorProps) {
  return (
    <div role="group" aria-label="Cómo querés viajar" className="grid grid-cols-3 gap-2">
      {TRIP_MODES.map((tripMode) => {
        const Icon = TRIP_MODE_ICONS[tripMode]
        const isSelected = tripMode === mode
        return (
          <Button
            key={tripMode}
            variant={isSelected ? 'default' : 'outline'}
            aria-pressed={isSelected}
            onClick={() => onModeChange(tripMode)}
          >
            <Icon aria-hidden />
            {TRIP_MODE_LABELS[tripMode]}
          </Button>
        )
      })}
    </div>
  )
}
