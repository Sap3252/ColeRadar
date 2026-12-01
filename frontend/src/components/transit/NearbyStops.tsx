import type { Coordinates, NearbyStop } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { ChevronRight, LocateFixed, LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { FormErrorAlert } from '@/components/feedback/FormErrorAlert'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { Button } from '@/components/ui/button'
import { useCurrentLocation } from '@/hooks/useCurrentLocation'
import { getStopPath } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useGetNearbyStopsQuery, useListLinesQuery } from '@/services/transitApi'
import { LineBadge } from './LineBadge'

/** Hasta dónde se buscan paradas: unas 5 cuadras. */
const NEARBY_RADIUS_METERS = 500
const METERS_PER_KILOMETER = 1_000
const kilometersFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

/** "a 80 m" o "a 1,2 km". */
const formatDistance = (meters: number) =>
  meters < METERS_PER_KILOMETER ? `a ${meters} m` : `a ${kilometersFormatter.format(meters / METERS_PER_KILOMETER)} km`

function NearbyStopItem({ stop, colorByLine }: { stop: NearbyStop; colorByLine: Map<string, string | undefined> }) {
  const corner = stop.description ? ` · ${stop.description.toLowerCase()}` : ''

  return (
    <li>
      <Link
        to={getStopPath(stop.id)}
        className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
      >
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-medium">{stop.name}</p>
          <p className="text-sm text-muted-foreground">
            {formatDistance(stop.distanceMeters)} · parada {stop.id}
            {corner}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {stop.lines.map((line) => (
              <LineBadge key={line} name={line} color={colorByLine.get(line)} />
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
  const { data: lines } = useListLinesQuery()
  const colorByLine = new Map(lines?.map(({ name, color }) => [name, color]))

  const renderResults = () => {
    if (!location) return null
    if (isFetching) return <LoadingIndicator message="Buscando paradas cerca tuyo…" />
    if (error || !stops) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />
    if (stops.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          No hay paradas a menos de {NEARBY_RADIUS_METERS} metros de donde estás.
        </p>
      )
    }
    return (
      <ul className="divide-y overflow-hidden rounded-xl border">
        {stops.map((stop) => (
          <NearbyStopItem key={stop.id} stop={stop} colorByLine={colorByLine} />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="nearby-stops-title" className="space-y-3">
      <div className="space-y-1">
        <h2 id="nearby-stops-title" className="text-lg font-semibold">
          Paradas cerca tuyo
        </h2>
        <p className="text-sm text-muted-foreground">Usamos tu ubicación solo para esta búsqueda: no la guardamos.</p>
      </div>
      <Button variant="outline" onClick={() => locate(setLocation)} disabled={isLocating}>
        {isLocating ? <LoaderCircle className="animate-spin" aria-hidden /> : <LocateFixed aria-hidden />}
        {location ? 'Actualizar mi ubicación' : 'Usar mi ubicación'}
      </Button>
      {locationError && <FormErrorAlert message={locationError} />}
      {renderResults()}
    </section>
  )
}
