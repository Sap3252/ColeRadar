import type { LineRouteLeg } from '@coleradar/shared'
import { ChevronRight } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'
import { getStopPath } from '@/routes/paths'

/** id del elemento de la lista para cada parada, así se la puede llevar a la vista. */
const getRouteStopElementId = (stopId: string) => `parada-${stopId}`

interface RouteStopsViewerProps {
  leg: LineRouteLeg
  /** La parada desde la que se llegó: se resalta y se centra. */
  highlightedStopId: string | null
}

/**
 * Lista de paradas en un visor de altura fija que se desliza por dentro: entra en la pantalla de un
 * celular junto con el mapa. La parada desde la que se llegó se centra moviendo solo el visor, no la
 * página (si no, en el celular el mapa quedaba fuera de la pantalla).
 */
export function RouteStopsViewer({ leg, highlightedStopId }: RouteStopsViewerProps) {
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
      className={cn(SURFACE, 'relative max-h-64 overflow-y-auto overscroll-contain lg:max-h-[28rem]')}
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
                  'flex items-center gap-3 px-4 py-3 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset',
                  // El mismo azul que la parada resaltada en el mapa.
                  isHighlighted && 'bg-line-default/10 hover:bg-line-default/15',
                )}
              >
                <span className="w-7 shrink-0 text-right text-sm text-muted-foreground tabular-nums">{index + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm leading-snug font-semibold">{stop.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {isHighlighted ? `Parada ${stop.id}, tu parada` : `Parada ${stop.id}`}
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
