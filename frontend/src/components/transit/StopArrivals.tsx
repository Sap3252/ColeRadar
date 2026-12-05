import type { Arrival, PossibleDetour } from '@coleradar/shared'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE } from '@/components/layout/surfaces'
import { useAuthSession } from '@/hooks/useAuthSession'
import { useLineByName } from '@/hooks/useLineByName'
import { useLivePossibleDetours } from '@/hooks/useLivePossibleDetours'
import { useLiveStopArrivals } from '@/hooks/useLiveStopArrivals'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/services/apiErrors'
import { ArrivalsRadar } from './ArrivalsRadar'
import { NextArrivalBoard } from './NextArrivalBoard'
import { PassageQuestion } from './PassageQuestion'

/** Las líneas marcadas como posible desvío (RF-20) se muestran aparte, sin sus arribos. */
function withoutDetouredLines(arrivals: Arrival[], possibleDetours: PossibleDetour[]): Arrival[] {
  const detouredLines = new Set(possibleDetours.map(({ line }) => line))
  return arrivals.filter(({ line }) => !detouredLines.has(line))
}

/**
 * Próximos colectivos que pasan por la parada, pedidos directo a la Municipalidad: el primero en el
 * panel y los demás en el radar.
 */
export function StopArrivals({ stopId }: { stopId: string }) {
  const { data, error, isLoading, isFetching, fulfilledTimeStamp, refetch } = useLiveStopArrivals(stopId)
  // Si no se pueden traer las marcas (por ejemplo, el backend está despertando), los arribos se muestran igual.
  const { data: possibleDetours = [] } = useLivePossibleDetours(stopId)
  const { session } = useAuthSession()
  const lineByName = useLineByName()

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className={cn(SURFACE, 'p-4')}>
          <LoadingIndicator message="Consultando los próximos colectivos…" />
        </div>
      )
    }
    if (error || !data) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    const [next, ...later] = withoutDetouredLines(data, possibleDetours)
    if (!next && possibleDetours.length === 0) {
      return <EmptyState title="No hay colectivos en camino a esta parada por ahora." />
    }
    // Recién a 0 minutos tiene sentido preguntar si pasó: antes todavía no llegó.
    const canAskPassage = Boolean(session) && next?.minutes === 0
    const hasRadar = later.length > 0 || possibleDetours.length > 0

    return (
      <>
        {next && <NextArrivalBoard arrival={next} line={lineByName.get(next.line)} stopId={stopId} />}
        {canAskPassage && <PassageQuestion stopId={stopId} line={next.line} className={cn(SURFACE, 'px-4 py-3')} />}
        {hasRadar && (
          <ArrivalsRadar
            arrivals={later}
            possibleDetours={possibleDetours}
            stopId={stopId}
            canReportPassage={Boolean(session)}
            updatedAt={fulfilledTimeStamp}
            isFetching={isFetching}
            onRefresh={refetch}
          />
        )}
      </>
    )
  }

  return (
    <section aria-label="Próximos colectivos" className="max-w-2xl space-y-3">
      {renderContent()}
      <p className="text-xs text-muted-foreground">Se actualiza solo cada 30 segundos mientras mirás esta pantalla.</p>
    </section>
  )
}
