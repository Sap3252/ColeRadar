import type { TripLeg, TripMode, TripOption, TripPoint } from '@coleradar/shared'
import { Fragment, type ReactNode } from 'react'
import { LineBadge } from '@/components/transit/LineBadge'
import { cn } from '@/lib/utils'
import { formatDistance, formatDuration, formatTime } from './tripFormat'
import { TripPointDot, type TripPointKind } from './TripPointDot'

// El riel repite los trazos del mapa: colectivo en azul, bici en verde y caminata punteada.
const RAIL_BY_MODE: Record<TripMode, string> = {
  bus: 'w-1 bg-line-default',
  bike: 'w-1 bg-line-green',
  walk: 'w-0 border-l-3 border-dotted border-muted-foreground',
}
const RAIL = 'absolute left-1/2 -translate-x-1/2'

/** "PTE. ROCA y MONTEVIDEO, parada 7249": con el número se la puede consultar en la parada. */
const describePoint = ({ name, stopId }: TripPoint) => (stopId ? `${name}, parada ${stopId}` : name)

/** Fila de la línea de tiempo: el riel a la izquierda y el texto a la derecha. */
function TimelineRow({ rail, className, children }: { rail: ReactNode; className?: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[1.5rem_1fr] gap-x-3">
      <div aria-hidden className="relative">
        {rail}
      </div>
      <div className={cn('min-w-0 space-y-0.5', className)}>{children}</div>
    </li>
  )
}

interface PointRowProps {
  kind: TripPointKind
  /** El tramo que llega a este punto y el que sale, para continuar el riel por arriba y por abajo. */
  arrivingMode?: TripMode
  leavingMode?: TripMode
  children: ReactNode
}

// El primer renglón de cada punto mide 28 px (entra un cartel de línea): el punto va centrado en él.
const POINT_FIRST_LINE = 'flex min-h-7 flex-wrap items-center gap-x-1.5 font-semibold'

function PointRow({ kind, arrivingMode, leavingMode, children }: PointRowProps) {
  const rail = (
    <>
      {arrivingMode && <span className={cn(RAIL, 'top-0 h-3.5', RAIL_BY_MODE[arrivingMode])} />}
      {leavingMode && <span className={cn(RAIL, 'top-3.5 bottom-0', RAIL_BY_MODE[leavingMode])} />}
      <TripPointDot kind={kind} className={cn(RAIL, 'top-1.5')} />
    </>
  )
  return <TimelineRow rail={rail}>{children}</TimelineRow>
}

/** Dónde bajarse del colectivo anterior y dónde subirse al siguiente, si el viaje cambia ahí. */
function BusChange({ arriving, leaving }: { arriving?: TripLeg; leaving?: TripLeg }) {
  return (
    <>
      {arriving?.mode === 'bus' && (
        <>
          <p className={POINT_FIRST_LINE}>Bajate</p>
          <p className="text-sm text-muted-foreground">{describePoint(arriving.to)}</p>
        </>
      )}
      {leaving?.mode === 'bus' && (
        <>
          <p className={POINT_FIRST_LINE}>
            Subí al <LineBadge name={leaving.line?.name ?? 'colectivo'} color={leaving.line?.color} />
          </p>
          <p className="text-sm text-muted-foreground">{describePoint(leaving.from)}</p>
        </>
      )}
    </>
  )
}

function getLegTitle({ mode, distanceMeters }: TripLeg) {
  if (mode === 'bus') return 'Viajás en el colectivo'
  if (mode === 'bike') return `Andá en bici ${formatDistance(distanceMeters)}`
  return `Caminá ${formatDistance(distanceMeters)}`
}

function LegRow({ leg }: { leg: TripLeg }) {
  return (
    <TimelineRow rail={<span className={cn(RAIL, 'inset-y-0', RAIL_BY_MODE[leg.mode])} />} className="py-3">
      <p className="text-sm">
        {getLegTitle(leg)}
        <span className="text-muted-foreground">, {formatDuration(leg.durationSeconds)}</span>
      </p>
      {/* Caminando o en bici hay muchas indicaciones: quedan plegadas para no alargar los pasos. */}
      {leg.mode !== 'bus' && leg.instructions.length > 0 && (
        <details className="text-sm text-muted-foreground">
          <summary className="cursor-pointer hover:text-foreground">Ver indicaciones</summary>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5">
            {leg.instructions.map((instruction, index) => (
              <li key={index}>{instruction}</li>
            ))}
          </ol>
        </details>
      )}
    </TimelineRow>
  )
}

interface TripStepsProps {
  trip: TripOption
  originLabel: string
  destinationLabel: string
}

/** Los pasos del viaje como una línea de tiempo, con los mismos colores que el recorrido en el mapa. */
export function TripSteps({ trip, originLabel, destinationLabel }: TripStepsProps) {
  const { legs } = trip
  const firstLeg = legs.at(0)
  const lastLeg = legs.at(-1)

  return (
    <ol aria-label="Pasos del viaje">
      <PointRow kind="origin" leavingMode={firstLeg?.mode}>
        <p className={POINT_FIRST_LINE}>Salís de {originLabel}</p>
        <p className="text-sm text-muted-foreground tabular-nums">{formatTime(trip.departureTime)}</p>
        <BusChange leaving={firstLeg} />
      </PointRow>
      {legs.map((leg, index) => {
        const nextLeg = legs[index + 1]
        return (
          <Fragment key={index}>
            <LegRow leg={leg} />
            {nextLeg && (
              <PointRow kind="stop" arrivingMode={leg.mode} leavingMode={nextLeg.mode}>
                <BusChange arriving={leg} leaving={nextLeg} />
                {leg.mode !== 'bus' && nextLeg.mode !== 'bus' && (
                  <p className={POINT_FIRST_LINE}>{describePoint(nextLeg.from)}</p>
                )}
              </PointRow>
            )}
          </Fragment>
        )
      })}
      <PointRow kind="destination" arrivingMode={lastLeg?.mode}>
        <BusChange arriving={lastLeg} />
        <p className={POINT_FIRST_LINE}>Llegás a {destinationLabel}</p>
        <p className="text-sm text-muted-foreground tabular-nums">{formatTime(trip.arrivalTime)}</p>
      </PointRow>
    </ol>
  )
}
