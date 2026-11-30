import { MAX_LIMIT } from '@coleradar/shared'
import { lazy, Suspense, useRef, useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlaceCard } from '@/components/places/PlaceCard'
import { PlaceFilters, type CategoryFilter } from '@/components/places/PlaceFilters'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { cn } from '@/lib/utils'
import { useListPlacesQuery } from '@/services/placesApi'

// Leaflet pesa bastante: se baja recién cuando alguien abre esta página.
const PlacesMap = lazy(() =>
  import('@/components/places/PlacesMap').then((module) => ({ default: module.PlacesMap })),
)

const SEARCH_DELAY_MS = 300

export function PlacesPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('')
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const mapSectionRef = useRef<HTMLElement>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DELAY_MS)
  // Hasta sumar la paginación se piden todos los que entran en una página de la API.
  const { data, isLoading, isFetching, isError, refetch } = useListPlacesQuery({
    limit: MAX_LIMIT,
    search: debouncedSearch || undefined,
    category: category || undefined,
  })
  const places = data?.data ?? []
  const hasFilters = Boolean(debouncedSearch || category)

  const clearFilters = () => {
    setSearch('')
    setCategory('')
  }

  // En el celular el mapa queda arriba de la lista: se sube hasta él para ver el lugar elegido.
  const showOnMap = (placeId: string) => {
    setSelectedPlaceId(placeId)
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const renderList = () => {
    if (isLoading) return <LoadingIndicator message="Cargando lugares…" />
    if (isError) return <LoadError message="No pudimos cargar los lugares." onRetry={refetch} />
    if (places.length === 0) {
      return hasFilters ? (
        <EmptyState
          title="No encontramos lugares con esa búsqueda"
          action={
            <Button variant="outline" size="sm" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <EmptyState title="Todavía no hay lugares cargados" />
      )
    }
    return (
      <ul className={cn('space-y-3 transition-opacity', isFetching && 'opacity-60')}>
        {places.map((place) => (
          <li key={place.id}>
            <PlaceCard
              place={place}
              isSelected={place.id === selectedPlaceId}
              onShowOnMap={showOnMap}
            />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <PageHeader
        title="Lugares"
        description="Hospitales, facultades, terminales y otros destinos frecuentes de Rosario."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-label="Listado de lugares" className="space-y-4">
          <PlaceFilters
            search={search}
            category={category}
            onSearchChange={setSearch}
            onCategoryChange={setCategory}
          />
          {renderList()}
        </section>
        <section
          ref={mapSectionRef}
          aria-label="Mapa"
          className="order-first h-72 scroll-mt-4 sm:h-96 lg:sticky lg:top-6 lg:order-last lg:h-[calc(100dvh-8rem)]"
        >
          <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
            <PlacesMap places={places} selectedPlaceId={selectedPlaceId} onSelect={setSelectedPlaceId} />
          </Suspense>
        </section>
      </div>
    </>
  )
}
