import type { Arrival, Line, PossibleDetour } from '@coleradar/shared'
import { ChevronRight, RotateCw } from 'lucide-react'
import { Link } from 'react-router'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Button } from '@/components/ui/button'
import { useAuthSession } from '@/hooks/useAuthSession'
import { useLineByName } from '@/hooks/useLineByName'
import { useLivePossibleDetours } from '@/hooks/useLivePossibleDetours'
import { useLiveStopArrivals } from '@/hooks/useLiveStopArrivals'
import { getLinePath } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { ArrivalSourceDot } from './ArrivalSourceDot'
import { DetouredLineItem } from './DetouredLineItem'
import { LineBadge } from './LineBadge'
import { PassageQuestion } from './PassageQuestion'

const SECONDS_PER_MINUTE = 60
const MINUTES_PER_HOUR = 60

const timeFormatter = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const updatedAtFormatter = new Intl.DateTimeFormat('es-AR', { timeStyle: 'medium', hourCycle: 'h23' })

/** "Llegando", "En 13 min" o "En 7 h 49 min". */
function describeWait(minutes: number): string {
  if (minutes === 0) return 'Llegando'
  if (minutes < MINUTES_PER_HOUR) return `En ${minutes} min`
  const hours = Math.floor(minutes / MINUTES_PER_HOUR)
  const rest = minutes % MINUTES_PER_HOUR
  return rest === 0 ? `En ${hours} h` : `En ${hours} h ${rest} min`
}

/** "3 min atrasado" o "2 min adelantado"; nada si va en horario o el dato es programado. */
function describeDelay({ source, delaySeconds }: Arrival): string | null {
  if (source !== 'realtime' || !delaySeconds) return null
  const minutes = Math.round(Math.abs(delaySeconds) / SECONDS_PER_MINUTE)
  if (minutes === 0) return null
  return `${minutes} min ${delaySeconds > 0 ? 'atrasado' : 'adelantado'}`
}

/** Las líneas marcadas como posible desvío (RF-20) se muestran aparte, sin sus arribos. */
function withoutDetouredLines(arrivals: Arrival[], possibleDetours: PossibleDetour[]): Arrival[] {
  const detouredLines = new Set(possibleDetours.map(({ line }) => line))
  return arrivals.filter(({ line }) => !detouredLines.has(line))
}

interface ArrivalRowProps {
  arrival: Arrival
  /** La línea del listado (con su id y su color); si no figura, el arribo no lleva a ningún lado. */
  line?: Line
  stopId: string
}

interface ArrivalItemProps extends ArrivalRowProps {
  /** Solo los logueados pueden avisar si pasó el colectivo (RF-20). */
  canReportPassage: boolean
}

const ARRIVAL_ROW_CLASSES = 'flex items-center gap-3 p-4'

function ArrivalRow({ arrival, line, stopId }: ArrivalRowProps) {
  const delay = describeDelay(arrival)
  const isRealtime = arrival.source === 'realtime'

  const content = (
    <>
      <LineBadge name={arrival.line} color={line?.color} />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-medium">
          {describeWait(arrival.minutes)}
          <span className="font-normal text-muted-foreground"> · {timeFormatter.format(new Date(arrival.arrivalTime))}</span>
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-2">
            <ArrivalSourceDot isRealtime={isRealtime} />
            {isRealtime ? 'En tiempo real' : 'Programado'}
          </span>
          {delay && <span>{delay}</span>}
        </p>
      </div>
    </>
  )

  if (!line) return <div className={ARRIVAL_ROW_CLASSES}>{content}</div>

  // Al tocar el arribo se ve el recorrido de esa línea, en el sentido que pasa por esta parada.
  return (
    <Link
      to={getLinePath(line.id, stopId)}
      aria-label={`${arrival.line}, ${describeWait(arrival.minutes).toLowerCase()}. Ver su recorrido`}
      className={`${ARRIVAL_ROW_CLASSES} transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none`}
    >
      {content}
      <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  )
}

function ArrivalItem({ canReportPassage, ...row }: ArrivalItemProps) {
  // Recién a 0 minutos tiene sentido preguntar si pasó: antes todavía no llegó. La pregunta va fuera de
  // la fila porque la fila es un enlace, y un botón no puede ir dentro de otro elemento que se toca.
  const canAskPassage = canReportPassage && row.arrival.minutes === 0
  return (
    <li>
      <ArrivalRow {...row} />
      {canAskPassage && <PassageQuestion stopId={row.stopId} line={row.arrival.line} />}
    </li>
  )
}

/** Próximos colectivos que pasan por la parada, pedidos directo a la Municipalidad. */
export function StopArrivals({ stopId }: { stopId: string }) {
  const { data, error, isLoading, isFetching, fulfilledTimeStamp, refetch } = useLiveStopArrivals(stopId)
  // Si no se pueden traer las marcas (por ejemplo, el backend está despertando), los arribos se muestran igual.
  const { data: possibleDetours = [] } = useLivePossibleDetours(stopId)
  const { session } = useAuthSession()
  const lineByName = useLineByName()

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Consultando los próximos colectivos…" />
    if (error || !data) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    const arrivals = withoutDetouredLines(data, possibleDetours)
    if (arrivals.length === 0 && possibleDetours.length === 0) {
      return <p className="text-sm text-muted-foreground">No hay colectivos en camino a esta parada por ahora.</p>
    }
    return (
      <ul className={SURFACE_LIST}>
        {possibleDetours.map((detour) => (
          <DetouredLineItem key={detour.line} detour={detour} color={lineByName.get(detour.line)?.color} />
        ))}
        {arrivals.map((arrival, index) => (
          // Una línea puede tener varios arribos: el índice desempata los del mismo minuto.
          <ArrivalItem
            key={`${arrival.line}-${arrival.minutes}-${index}`}
            arrival={arrival}
            line={lineByName.get(arrival.line)}
            stopId={stopId}
            canReportPassage={Boolean(session)}
          />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="arrivals-title" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="arrivals-title" className={SECTION_TITLE}>
          Próximos colectivos
        </h2>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {fulfilledTimeStamp && <span>Actualizado a las {updatedAtFormatter.format(fulfilledTimeStamp)}</span>}
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isFetching}>
            <RotateCw className={isFetching ? 'animate-spin' : undefined} aria-hidden />
            Actualizar
          </Button>
        </div>
      </div>
      {renderContent()}
      <p className="text-xs text-muted-foreground">Se actualiza solo cada 30 segundos mientras mirás esta pantalla.</p>
    </section>
  )
}
