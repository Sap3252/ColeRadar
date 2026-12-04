import type { LineRouteLeg, RouteDirection } from '@coleradar/shared'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Button } from '@/components/ui/button'
import type { BusEstimate } from './busEstimate'
import { BusEstimateNotice } from './BusEstimateNotice'
import { RouteStopsViewer } from './RouteStopsViewer'

const DIRECTION_LABELS: Record<RouteDirection, string> = { outbound: 'Ida', inbound: 'Vuelta' }

/** "Ida hacia OVIDIO LAGOS y BATLLE Y ORDOÑEZ": el destino es la última parada del sentido. */
function describeLeg({ direction, stops }: LineRouteLeg): string {
  const lastStop = stops.at(-1)
  return lastStop ? `${DIRECTION_LABELS[direction]} hacia ${lastStop.name}` : DIRECTION_LABELS[direction]
}

interface LineRouteSectionProps {
  lineName: string
  legs: LineRouteLeg[]
  /** El sentido que se muestra. */
  leg: LineRouteLeg
  highlightedStopId: string | null
  busEstimate: BusEstimate | null
  onDirectionChange: (direction: RouteDirection) => void
  className?: string
}

/** Sección "Recorrido": selector de ida y vuelta, visor de paradas y qué se sabe del próximo colectivo. */
export function LineRouteSection({
  lineName,
  legs,
  leg,
  highlightedStopId,
  busEstimate,
  onDirectionChange,
  className,
}: LineRouteSectionProps) {
  return (
    <section aria-labelledby="route-stops-title" className={className}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="route-stops-title" className={SECTION_TITLE}>
            Recorrido
          </h2>
          {legs.length > 1 && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Sentido del recorrido">
              {legs.map((candidate) => (
                <Button
                  key={candidate.direction}
                  variant={candidate.direction === leg.direction ? 'default' : 'outline'}
                  size="sm"
                  aria-pressed={candidate.direction === leg.direction}
                  onClick={() => onDirectionChange(candidate.direction)}
                >
                  {DIRECTION_LABELS[candidate.direction]}
                </Button>
              ))}
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {describeLeg(leg)} · {leg.stops.length} paradas
        </p>
        <RouteStopsViewer leg={leg} highlightedStopId={highlightedStopId} />
        {/* Debajo del visor: así, en el celular, el mapa y la parada propia entran en la pantalla. */}
        {busEstimate && <BusEstimateNotice estimate={busEstimate} lineName={lineName} />}
      </div>
    </section>
  )
}
