import { DEFAULT_TRIP_MODE, type TripMode } from '@coleradar/shared'
import { skipToken } from '@reduxjs/toolkit/query'
import { LocateFixed } from 'lucide-react'
import { lazy, Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { PageHeader } from '@/components/layout/PageHeader'
import { SURFACE } from '@/components/layout/surfaces'
import { LocationSearch } from '@/components/planner/LocationSearch'
import { placeToEndpoint, type TripEndpoint } from '@/components/planner/tripEndpoint'
import { TRIP_MODE_LABELS } from '@/components/planner/tripFormat'
import { TripModeSelector } from '@/components/planner/TripModeSelector'
import { TripOptionCard } from '@/components/planner/TripOptionCard'
import { TripPointDot } from '@/components/planner/TripPointDot'
import { Button } from '@/components/ui/button'
import { useCurrentLocation } from '@/hooks/useCurrentLocation'
import { cn } from '@/lib/utils'
import { PLANNER_DESTINATION_PARAM } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useGetPlaceQuery } from '@/services/placesApi'
import { usePlanTripQuery } from '@/services/plannerApi'

// Leaflet pesa bastante: se baja recién cuando alguien abre esta página.
const TripMap = lazy(() =>
  import('@/components/planner/TripMap').then((module) => ({ default: module.TripMap })),
)

const MY_LOCATION_LABEL = 'Mi ubicación'

export function PlannerPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const destinationPlaceId = searchParams.get(PLANNER_DESTINATION_PARAM)

  const [origin, setOrigin] = useState<TripEndpoint | null>(null)
  const [chosenDestination, setChosenDestination] = useState<TripEndpoint | null>(null)
  const [mode, setMode] = useState<TripMode>(DEFAULT_TRIP_MODE)
  const [selectedTripIndex, setSelectedTripIndex] = useState(0)
  const currentLocation = useCurrentLocation()

  // Desde el botón "Cómo llego" de un lugar, el destino llega en la URL (?destino=<id>).
  const destinationPlace = useGetPlaceQuery(destinationPlaceId ?? skipToken)
  // currentData y no data: al tocar "Cambiar" se saca el lugar de la URL y la consulta se saltea,
  // pero data seguiría devolviendo el último lugar y el destino volvería a aparecer.
  const placeFromUrl = destinationPlace.currentData
  const destination = useMemo(
    () => chosenDestination ?? (placeFromUrl ? placeToEndpoint(placeFromUrl) : null),
    [chosenDestination, placeFromUrl],
  )

  const trips = usePlanTripQuery(
    origin && destination ? { from: origin.location, to: destination.location, mode } : skipToken,
  )
  // currentData y no data: mientras se calcula un viaje nuevo no se muestra el anterior.
  const tripOptions = trips.currentData ?? []
  const selectedTrip = tripOptions[selectedTripIndex] ?? null

  const changeOrigin = (endpoint: TripEndpoint | null) => {
    setOrigin(endpoint)
    setSelectedTripIndex(0)
  }

  const changeDestination = (endpoint: TripEndpoint | null) => {
    setChosenDestination(endpoint)
    setSelectedTripIndex(0)
    // Elegido a mano, el lugar de la URL ya no es el destino.
    if (destinationPlaceId) {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current)
          params.delete(PLANNER_DESTINATION_PARAM)
          return params
        },
        { replace: true },
      )
    }
  }

  const changeMode = (nextMode: TripMode) => {
    setMode(nextMode)
    setSelectedTripIndex(0)
  }

  const locateMe = () =>
    currentLocation.locate((location) => changeOrigin({ label: MY_LOCATION_LABEL, location }))

  const renderTrips = () => {
    if (!origin || !destination) {
      return (
        <p className="text-sm text-muted-foreground">
          Elegí desde dónde salís y a dónde vas para ver qué colectivo tomar.
        </p>
      )
    }
    if (trips.isFetching) return <LoadingIndicator message="Buscando viajes…" />
    if (trips.isError) return <LoadError message={getApiErrorMessage(trips.error)} onRetry={trips.refetch} />
    if (tripOptions.length === 0) {
      return (
        <EmptyState
          title={`No encontramos un viaje (${TRIP_MODE_LABELS[mode].toLowerCase()})`}
          description="Puede pasar si alguno de los puntos queda lejos de los recorridos. Probá con otro modo o con otro punto."
        />
      )
    }
    return (
      <ul className="space-y-3" aria-label="Opciones de viaje">
        {tripOptions.map((trip, index) => (
          <li key={index}>
            <TripOptionCard
              trip={trip}
              mode={mode}
              originLabel={origin.label}
              destinationLabel={destination.label}
              isSelected={index === selectedTripIndex}
              onSelect={() => setSelectedTripIndex(index)}
            />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <PageHeader
        title="Cómo llego"
        description="Elegí el origen y el destino: te decimos qué colectivo tomar, dónde subir y dónde bajar."
      />
      {/* En escritorio el mapa ocupa la columna derecha entera; el espacio que sobra va debajo de las opciones. */}
      <div className="grid gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <section aria-label="Origen y destino" className={cn(SURFACE, 'space-y-4 p-4 sm:p-5')}>
          <LocationSearch
            label="Desde"
            placeholder="Una dirección, una esquina o un lugar"
            value={origin}
            onChange={changeOrigin}
            marker={<TripPointDot kind="origin" />}
          >
            <Button
              variant="link"
              size="sm"
              className="h-auto px-0"
              disabled={currentLocation.isLocating}
              onClick={locateMe}
            >
              <LocateFixed aria-hidden />
              {currentLocation.isLocating ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}
            </Button>
            {currentLocation.error && (
              <p className="text-sm text-destructive" role="alert">
                {currentLocation.error}
              </p>
            )}
          </LocationSearch>
          {destinationPlace.isLoading ? (
            <LoadingIndicator message="Cargando el destino…" />
          ) : (
            <LocationSearch
              label="Hasta"
              placeholder="Por ejemplo «Hospital Centenario» o «Córdoba 1500»"
              value={destination}
              onChange={changeDestination}
              marker={<TripPointDot kind="destination" />}
            />
          )}
          <TripModeSelector mode={mode} onModeChange={changeMode} />
        </section>
        <section
          aria-label="Mapa"
          className="h-72 sm:h-96 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-[calc(100dvh-8rem)]"
        >
          <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
            <TripMap origin={origin} destination={destination} trip={selectedTrip} />
          </Suspense>
        </section>
        <section aria-label="Opciones de viaje" className="space-y-3">
          {renderTrips()}
        </section>
      </div>
    </>
  )
}
