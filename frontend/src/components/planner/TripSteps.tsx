import type { TripLeg, TripPoint } from '@coleradar/shared'
import { formatDistance, formatDuration, TRIP_MODE_ICONS } from './tripFormat'

/** "PTE. ROCA y MONTEVIDEO (parada 7249)": con el número se la puede consultar en la parada. */
const describePoint = ({ name, stopId }: TripPoint) => (stopId ? `${name} (parada ${stopId})` : name)

function getLegTitle({ mode, line, distanceMeters }: TripLeg) {
  if (mode === 'bus') return `Tomá el ${line?.name ?? 'colectivo'}`
  if (mode === 'bike') return `Andá en bici ${formatDistance(distanceMeters)}`
  return `Caminá ${formatDistance(distanceMeters)}`
}

function LegDetail({ leg }: { leg: TripLeg }) {
  if (leg.mode === 'bus') {
    return (
      <p className="text-sm text-muted-foreground">
        Subí en {describePoint(leg.from)} y bajate en {describePoint(leg.to)}.
      </p>
    )
  }
  // Caminando o en bici hay muchas indicaciones: quedan plegadas para no alargar la lista.
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="cursor-pointer">Hasta {describePoint(leg.to)}</summary>
      <ol className="mt-1 list-decimal space-y-0.5 pl-5">
        {leg.instructions.map((instruction, index) => (
          <li key={index}>{instruction}</li>
        ))}
      </ol>
    </details>
  )
}

export function TripSteps({ legs }: { legs: TripLeg[] }) {
  return (
    <ol className="space-y-3" aria-label="Pasos del viaje">
      {legs.map((leg, index) => {
        const Icon = TRIP_MODE_ICONS[leg.mode]
        return (
          <li key={index} className="flex gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-sm font-medium">
                {getLegTitle(leg)}
                <span className="font-normal text-muted-foreground"> · {formatDuration(leg.durationSeconds)}</span>
              </p>
              <LegDetail leg={leg} />
            </div>
          </li>
        )
      })}
    </ol>
  )
}
