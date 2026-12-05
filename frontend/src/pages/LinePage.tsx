import { MAX_LIMIT, type RouteDirection } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { lazy, Suspense, useState } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PAGE_TITLE } from '@/components/layout/typography'
import { CurrentNoticesBanner } from '@/components/notices/CurrentNoticesBanner'
import { LineBadge } from '@/components/transit/LineBadge'
import { formatCompany } from '@/components/transit/lineFormat'
import { getLineRouteFocus } from '@/components/transit/lineRouteFocus'
import { LineRouteSection } from '@/components/transit/LineRouteSection'
import { useLiveStopArrivals } from '@/hooks/useLiveStopArrivals'
import { cn } from '@/lib/utils'
import { getStopPath, LINE_STOP_PARAM, PATHS } from '@/routes/paths'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useListNoticesQuery } from '@/services/noticesApi'
import { useGetLineRouteQuery } from '@/services/transitApi'

// El mapa (Leaflet) se carga recién cuando hace falta, para no hacer más pesada la primera carga de la app.
const LineRouteMap = lazy(() =>
  import('@/components/transit/LineRouteMap').then((module) => ({ default: module.LineRouteMap })),
)

/** RF-02: recorrido de ida y de vuelta de una línea en el mapa, con sus paradas y sus avisos vigentes. */
export function LinePage() {
  const { id } = useParams<'id'>()
  const [searchParams] = useSearchParams()
  // Si se llegó tocando un arribo, la parada desde la que se miraba (?parada=2434).
  const fromStopId = searchParams.get(LINE_STOP_PARAM)
  const { data: route, error, isLoading, refetch } = useGetLineRouteQuery(id ?? skipToken)
  // null = todavía no se eligió: se usa el sentido que pasa por la parada de origen, o la ida.
  const [chosenDirection, setChosenDirection] = useState<RouteDirection | null>(null)
  // Los arribos de la parada de origen, para estimar dónde viene el próximo colectivo de esta línea.
  const { data: fromStopArrivals } = useLiveStopArrivals(fromStopId)
  // Los mismos parámetros que CurrentNoticesBanner: RTK Query hace un solo pedido para el banner y el mapa.
  const { data: currentNotices } = useListNoticesQuery(
    route ? { current: true, line: route.line.name, limit: MAX_LIMIT } : skipToken,
  )

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando el recorrido…" />
    if (getApiErrorStatus(error) === 404) {
      return <EmptyState title="Esta línea no existe" description="Elegila del listado de líneas." />
    }
    if (!route) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    const { leg, highlightedStop, busEstimate, bus } = getLineRouteFocus({
      route,
      fromStopId,
      chosenDirection,
      fromStopArrivals,
    })
    const highlightedStopId = highlightedStop?.id ?? null

    // En el celular va todo en una columna: título, mapa, recorrido y avisos, para que el mapa y la
    // parada propia entren juntos en la pantalla. En pantallas grandes, el mapa va fijo a la derecha.
    return (
      <div className="grid gap-6 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr]">
        <header className="space-y-1 lg:col-start-1 lg:row-start-1">
          <h1 className={cn(PAGE_TITLE, 'flex flex-wrap items-center gap-3')}>
            Línea <LineBadge name={route.line.name} color={route.line.color} size="lg" />
          </h1>
          <p className="text-muted-foreground">{formatCompany(route.line.company)}</p>
        </header>
        {leg && (
          <section
            aria-label="Mapa del recorrido"
            className="h-64 sm:h-96 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:h-[calc(100dvh-8rem)]"
          >
            <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
              <LineRouteMap
                leg={leg}
                highlightedStopId={highlightedStopId}
                bus={bus}
                notices={currentNotices?.data ?? []}
              />
            </Suspense>
          </section>
        )}
        {leg && (
          <LineRouteSection
            legs={route.legs}
            leg={leg}
            highlightedStopId={highlightedStopId}
            busEstimate={busEstimate}
            onDirectionChange={setChosenDirection}
            className="lg:col-start-1 lg:row-start-3"
          />
        )}
        <div className="lg:col-start-1 lg:row-start-2">
          <CurrentNoticesBanner line={route.line.name} />
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Si se llegó desde los arribos de una parada, "atrás" vuelve a esa parada. */}
      {fromStopId ? (
        <BackLink to={getStopPath(fromStopId)}>Tu parada</BackLink>
      ) : (
        <BackLink to={PATHS.lines}>Líneas</BackLink>
      )}
      {renderContent()}
    </>
  )
}
