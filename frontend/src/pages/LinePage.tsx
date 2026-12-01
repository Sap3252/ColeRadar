import type { LineRouteLeg, RouteDirection } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { BusFront, ChevronRight } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { CurrentNoticesBanner } from '@/components/notices/CurrentNoticesBanner'
import { estimateBusPosition, type BusEstimate } from '@/components/transit/busEstimate'
import { formatApproximateDistance } from '@/components/transit/formatDistance'
import { LineBadge } from '@/components/transit/LineBadge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getStopPath, LINE_STOP_PARAM, PATHS } from '@/routes/paths'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useGetLineRouteQuery, useGetStopArrivalsQuery } from '@/services/transitApi'

/** Igual que en la pantalla de parada: la estimación se actualiza cada 30 segundos. */
const ARRIVALS_REFRESH_MS = 30_000

// El mapa (Leaflet) se carga recién cuando hace falta, para no hacer más pesada la primera carga de la app.
const LineRouteMap = lazy(() =>
  import('@/components/transit/LineRouteMap').then((module) => ({ default: module.LineRouteMap })),
)

const DIRECTION_LABELS: Record<RouteDirection, string> = { outbound: 'Ida', inbound: 'Vuelta' }

/** "Ida hacia OVIDIO LAGOS y BATLLE Y ORDOÑEZ": el destino es la última parada del sentido. */
function describeLeg({ direction, stops }: LineRouteLeg): string {
  const lastStop = stops.at(-1)
  return lastStop ? `${DIRECTION_LABELS[direction]} hacia ${lastStop.name}` : DIRECTION_LABELS[direction]
}

/** Qué se sabe del próximo colectivo de esta línea que llega a la parada desde la que se vino. */
function BusEstimateNotice({ estimate, lineName }: { estimate: BusEstimate; lineName: string }) {
  const arrives = estimate.minutes === 0 ? 'está llegando' : `llega en ${estimate.minutes} min`
  const message = {
    approaching: (distance: number) =>
      `El próximo ${lineName} ${arrives} y viene a ${formatApproximateDistance(distance)} de tu parada. En el mapa marcamos dónde estaría, aproximadamente.`,
    atTerminal: () => `El próximo ${lineName} ${arrives}: todavía no salió de la cabecera.`,
    scheduled: () =>
      `El próximo ${lineName} ${arrives} según el horario programado: sin seguimiento no podemos estimar dónde está.`,
  }

  return (
    <p className="flex gap-2 rounded-xl border bg-muted/30 p-3 text-sm" role="status">
      <BusFront className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>
        {estimate.kind === 'approaching' ? message.approaching(estimate.distanceMeters) : message[estimate.kind]()}
      </span>
    </p>
  )
}

/** id del elemento de la lista para cada parada, así se la puede llevar a la vista. */
const getRouteStopElementId = (stopId: string) => `parada-${stopId}`

/**
 * Lista de paradas en un visor de altura fija que se desliza por dentro: entra en la pantalla de un
 * celular junto con el mapa. La parada desde la que se llegó se centra moviendo solo el visor, no la
 * página (si no, en el celular el mapa quedaba fuera de la pantalla).
 */
function RouteStops({ leg, highlightedStopId }: { leg: LineRouteLeg; highlightedStopId: string | null }) {
  const viewerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const viewer = viewerRef.current
    if (!viewer) return
    const item = highlightedStopId ? document.getElementById(getRouteStopElementId(highlightedStopId)) : null
    // Sin parada para centrar (por ejemplo, al cambiar de sentido), el visor vuelve al principio.
    viewer.scrollTop = item ? item.offsetTop - viewer.clientHeight / 2 + item.offsetHeight / 2 : 0
  }, [highlightedStopId, leg])

  return (
    <div
      ref={viewerRef}
      // relative: así offsetTop de cada parada se mide desde el borde del visor.
      className="relative max-h-64 overflow-y-auto overscroll-contain rounded-xl border lg:max-h-[28rem]"
      tabIndex={0}
      aria-label="Paradas del recorrido (deslizá para ver todas)"
    >
      <ol className="divide-y">
        {leg.stops.map((stop, index) => {
          const isHighlighted = stop.id === highlightedStopId
          return (
            <li key={stop.id} id={getRouteStopElementId(stop.id)}>
              <Link
                to={getStopPath(stop.id)}
                aria-current={isHighlighted ? 'location' : undefined}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none',
                  isHighlighted && 'bg-primary/10 hover:bg-primary/15',
                )}
              >
                <span className="w-7 shrink-0 text-right text-sm text-muted-foreground tabular-nums">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{stop.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    Parada {stop.id}
                    {isHighlighted && ' · Tu parada'}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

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
  const { data: fromStopArrivals } = useGetStopArrivalsQuery(fromStopId ?? skipToken, {
    pollingInterval: ARRIVALS_REFRESH_MS,
    skipPollingIfUnfocused: true,
  })

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando el recorrido…" />
    if (getApiErrorStatus(error) === 404) {
      return <EmptyState title="Esta línea no existe" description="Elegila del listado de líneas." />
    }
    if (!route) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    const legWithFromStop = route.legs.find(({ stops }) => stops.some((stop) => stop.id === fromStopId))
    const direction = chosenDirection ?? legWithFromStop?.direction ?? 'outbound'
    // Si la línea tiene un solo recorrido (por ejemplo, circular), se muestra ese.
    const leg = route.legs.find((candidate) => candidate.direction === direction) ?? route.legs[0]
    const highlightedStop = leg?.stops.find((stop) => stop.id === fromStopId)
    const highlightedStopId = highlightedStop?.id ?? null
    // Solo en el sentido que pasa por la parada de origen tiene sentido ubicar al colectivo.
    const nextArrival = fromStopArrivals?.find((arrival) => arrival.line === route.line.name)
    const busEstimate = leg && highlightedStop && nextArrival ? estimateBusPosition(nextArrival, leg, highlightedStop) : null
    const bus =
      busEstimate?.kind === 'approaching' ? { lineName: route.line.name, location: busEstimate.location } : null

    // En el celular va todo en una columna: título, mapa, recorrido y avisos, para que el mapa y la
    // parada propia entren juntos en la pantalla. En pantallas grandes, el mapa va fijo a la derecha.
    return (
      <div className="grid gap-6 lg:grid-cols-2 lg:grid-rows-[auto_auto_1fr]">
        <header className="space-y-1 lg:col-start-1 lg:row-start-1">
          <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Línea <LineBadge name={route.line.name} color={route.line.color} className="px-3 py-1 text-base" />
          </h1>
          <p className="text-muted-foreground">{route.line.company}</p>
        </header>
        {leg && (
          <section
            aria-label="Mapa del recorrido"
            className="h-64 sm:h-96 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:h-[calc(100dvh-8rem)]"
          >
            <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
              <LineRouteMap leg={leg} highlightedStopId={highlightedStopId} bus={bus} />
            </Suspense>
          </section>
        )}
        {leg && (
          <section aria-labelledby="route-stops-title" className="space-y-3 lg:col-start-1 lg:row-start-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="route-stops-title" className="text-lg font-semibold">
                Recorrido
              </h2>
              {route.legs.length > 1 && (
                <div className="flex flex-wrap gap-2" role="group" aria-label="Sentido del recorrido">
                  {route.legs.map((candidate) => (
                    <Button
                      key={candidate.direction}
                      variant={candidate.direction === leg.direction ? 'default' : 'outline'}
                      size="sm"
                      aria-pressed={candidate.direction === leg.direction}
                      onClick={() => setChosenDirection(candidate.direction)}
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
            <RouteStops leg={leg} highlightedStopId={highlightedStopId} />
            {/* Debajo del visor: así, en el celular, el mapa y la parada propia entran en la pantalla. */}
            {busEstimate && <BusEstimateNotice estimate={busEstimate} lineName={route.line.name} />}
          </section>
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
