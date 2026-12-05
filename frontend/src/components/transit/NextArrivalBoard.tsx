import type { Arrival, Line } from '@coleradar/shared'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'
import { ArrivalSourceDot } from './ArrivalSourceDot'
import { describeArrivalDetail, describeWaitForScreenReader, splitHours } from './arrivalFormat'
import { LineBadge } from './LineBadge'
import { LineRouteLink } from './LineRouteLink'

const UNIT = 'text-2xl font-semibold'
const LONG_WAIT_NUMBER = 'text-6xl font-bold'

/** Los minutos gigantes del panel: "4 min", "Llegando" o "1 h 5 min". */
function BoardWait({ minutes }: { minutes: number }) {
  if (minutes === 0) return <span className={LONG_WAIT_NUMBER}>Llegando</span>

  const long = splitHours(minutes)
  if (!long) {
    return (
      <span>
        <span className="text-8xl font-bold">{minutes}</span> <span className={UNIT}>min</span>
      </span>
    )
  }
  return (
    <span>
      <span className={LONG_WAIT_NUMBER}>{long.hours}</span> <span className={UNIT}>h</span>
      {long.minutes > 0 && (
        <>
          {' '}
          <span className={LONG_WAIT_NUMBER}>{long.minutes}</span> <span className={UNIT}>min</span>
        </>
      )}
    </span>
  )
}

interface NextArrivalBoardProps {
  arrival: Arrival
  line?: Line
  stopId: string
}

/** Panel oscuro con el próximo colectivo, como el cartel luminoso del frente de un colectivo. */
export function NextArrivalBoard({ arrival, line, stopId }: NextArrivalBoardProps) {
  return (
    <LineRouteLink
      line={line}
      stopId={stopId}
      label={`${arrival.line}, ${describeWaitForScreenReader(arrival.minutes)}. Ver su recorrido`}
      className={cn(
        ASPHALT_SURFACE,
        'block space-y-1 rounded-xl px-4 pt-4 pb-3.5',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none',
      )}
    >
      <p className="text-sm font-semibold text-asphalt-foreground/65">Próximo colectivo</p>
      {/* En un celular angosto, "Llegando" o una espera larga pueden no entrar al lado del cartel: bajan
          de renglón y quedan a la derecha. */}
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <LineBadge name={arrival.line} color={line?.color} size="lg" />
        <p className="ml-auto text-right font-heading leading-[0.9] text-signal tabular-nums">
          <BoardWait minutes={arrival.minutes} />
        </p>
      </div>
      <p className="flex items-center gap-2 text-[0.9375rem] text-asphalt-foreground/80">
        <ArrivalSourceDot isRealtime={arrival.source === 'realtime'} />
        {describeArrivalDetail(arrival, { mentionsRealtime: true })}
      </p>
    </LineRouteLink>
  )
}
