import type { LineRouteLeg, RouteDirection } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { ChevronRight } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { CurrentNoticesBanner } from '@/components/notices/CurrentNoticesBanner'
import { LineBadge } from '@/components/transit/LineBadge'
import { Button } from '@/components/ui/button'
import { getStopPath, PATHS } from '@/routes/paths'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useGetLineRouteQuery } from '@/services/transitApi'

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

function RouteStops({ leg }: { leg: LineRouteLeg }) {
  return (
    <ol className="divide-y overflow-hidden rounded-xl border">
      {leg.stops.map((stop, index) => (
        <li key={stop.id}>
          <Link
            to={getStopPath(stop.id)}
            className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
          >
            <span className="w-7 shrink-0 text-right text-sm text-muted-foreground tabular-nums">{index + 1}</span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{stop.name}</span>
              <span className="block text-xs text-muted-foreground">Parada {stop.id}</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </Link>
        </li>
      ))}
    </ol>
  )
}

/** RF-02: recorrido de ida y de vuelta de una línea en el mapa, con sus paradas y sus avisos vigentes. */
export function LinePage() {
  const { id } = useParams<'id'>()
  const { data: route, error, isLoading, refetch } = useGetLineRouteQuery(id ?? skipToken)
  const [direction, setDirection] = useState<RouteDirection>('outbound')

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando el recorrido…" />
    if (getApiErrorStatus(error) === 404) {
      return <EmptyState title="Esta línea no existe" description="Elegila del listado de líneas." />
    }
    if (!route) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    // Si la línea tiene un solo recorrido (por ejemplo, circular), se muestra ese.
    const leg = route.legs.find((candidate) => candidate.direction === direction) ?? route.legs[0]

    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <header className="space-y-2">
            <h1 className="flex flex-wrap items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Línea <LineBadge name={route.line.name} color={route.line.color} className="px-3 py-1 text-base" />
            </h1>
            <p className="text-muted-foreground">{route.line.company}</p>
          </header>
          <CurrentNoticesBanner line={route.line.name} />
          {leg && (
            <section aria-labelledby="route-stops-title" className="space-y-3">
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
                      onClick={() => setDirection(candidate.direction)}
                    >
                      {DIRECTION_LABELS[candidate.direction]}
                    </Button>
                  ))}
                </div>
              )}
              <p className="text-sm text-muted-foreground">
                {describeLeg(leg)} · {leg.stops.length} paradas
              </p>
              <RouteStops leg={leg} />
            </section>
          )}
        </div>
        {leg && (
          <section
            aria-label="Mapa del recorrido"
            className="order-first h-72 sm:h-96 lg:sticky lg:top-6 lg:order-last lg:h-[calc(100dvh-8rem)]"
          >
            <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
              <LineRouteMap leg={leg} />
            </Suspense>
          </section>
        )}
      </div>
    )
  }

  return (
    <>
      <BackLink to={PATHS.lines}>Líneas</BackLink>
      {renderContent()}
    </>
  )
}
