import type { Coordinates, Line, NearbyStop } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { ChevronRight, LocateFixed, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { FormErrorAlert } from '@/components/feedback/FormErrorAlert'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE, SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Button } from '@/components/ui/button'
import { useCurrentLocation } from '@/hooks/useCurrentLocation'
import { useLineByName } from '@/hooks/useLineByName'
import { cn } from '@/lib/utils'
import { getStopPath } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useGetNearbyStopsQuery } from '@/services/transitApi'
import { formatDistance } from './formatDistance'
import { LineBadge } from './LineBadge'
import { describeStop } from './stopFormat'

/** Hasta dónde se buscan paradas: unas 5 cuadras. */
const NEARBY_RADIUS_METERS = 500

function NearbyStopItem({ stop, lineByName }: { stop: NearbyStop; lineByName: Map<string, Line> }) {
  return (
    <li>
      <Link
        to={getStopPath(stop.id)}
        className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
      >
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="leading-snug font-semibold">{stop.name}</p>
            <p className="text-sm text-muted-foreground tabular-nums">
              {describeStop(stop)}, a {formatDistance(stop.distanceMeters)}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {stop.lines.map((line) => (
              <LineBadge key={line} name={line} color={lineByName.get(line)?.color} />
            ))}
          </div>
        </div>
        <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
      </Link>
    </li>
  )
}

/** RF-04: paradas cercanas a la ubicación del usuario (geolocalización del navegador). */
export function NearbyStops() {
  const [location, setLocation] = useState<Coordinates | null>(null)
  const { locate, isLocating, error: locationError } = useCurrentLocation('Buscá la parada por su número.')
  const { data: stops, error, isFetching, refetch } = useGetNearbyStopsQuery(
    location ? { location, radiusMeters: NEARBY_RADIUS_METERS } : skipToken,
  )
  const lineByName = useLineByName()

  const renderResults = () => {
    if (!location) return null
    if (isFetching) {
      return (
        <div className={cn(SURFACE, 'p-4')}>
          <LoadingIndicator message="Buscando paradas cerca tuyo…" />
        </div>
      )
    }
    if (error || !stops) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />
    if (stops.length === 0) {
      return (
        <EmptyState
          title="No hay paradas cerca tuyo"
          description={`No encontramos paradas a menos de ${NEARBY_RADIUS_METERS} metros. Buscá la parada por su número.`}
        />
      )
    }
    return (
      <ul className={SURFACE_LIST}>
        {stops.map((stop) => (
          <NearbyStopItem key={stop.id} stop={stop} lineByName={lineByName} />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="nearby-stops-title" className="space-y-3">
      <div className="space-y-1">
        <h2 id="nearby-stops-title" className={SECTION_TITLE}>
          Paradas cerca tuyo
        </h2>
        <p className="text-sm text-muted-foreground">Usamos tu ubicación solo para esta búsqueda: no la guardamos.</p>
      </div>
      <Button variant="outline" onClick={() => locate(setLocation)} disabled={isLocating}>
        {isLocating ? <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden /> : <LocateFixed aria-hidden />}
        {location ? 'Actualizar mi ubicación' : 'Usar mi ubicación'}
      </Button>
      {locationError && <FormErrorAlert message={locationError} />}
      {renderResults()}
    </section>
  )
}
