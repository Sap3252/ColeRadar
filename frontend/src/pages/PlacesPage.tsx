import { DEFAULT_LIMIT } from '@coleradar/shared'
import { lazy, Suspense, useRef, useState } from 'react'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { PlaceCard } from '@/components/places/PlaceCard'
import { PlaceFilters, type CategoryFilter } from '@/components/places/PlaceFilters'
import { Button } from '@/components/ui/button'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { useListPlacesQuery } from '@/services/placesApi'

// Leaflet pesa bastante: se baja recién cuando alguien abre esta página.
const PlacesMap = lazy(() =>
  import('@/components/places/PlacesMap').then((module) => ({ default: module.PlacesMap })),
)

const SEARCH_DELAY_MS = 300
const FIRST_PAGE = 1

export function PlacesPage() {
  const [page, setPage] = usePageParam()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('')
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null)
  const listSectionRef = useRef<HTMLElement>(null)
  const mapSectionRef = useRef<HTMLElement>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DELAY_MS)
  const { data, isLoading, isFetching, isError, refetch } = useListPlacesQuery({
    page,
    limit: DEFAULT_LIMIT,
    search: debouncedSearch || undefined,
    category: category || undefined,
  })
  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  // El mapa muestra los lugares de la página actual, así coincide con la lista.
  const places = data?.data ?? []
  const hasFilters = Boolean(debouncedSearch || category)

  // Un filtro nuevo cambia los resultados: se arranca otra vez desde la primera página. Solo se
  // navega si hace falta, para no sumar una entrada al historial con cada tecla del buscador.
  const goToFirstPage = () => {
    if (page !== FIRST_PAGE) setPage(FIRST_PAGE)
  }

  const changeSearch = (nextSearch: string) => {
    setSearch(nextSearch)
    goToFirstPage()
  }

  const changeCategory = (nextCategory: CategoryFilter) => {
    setCategory(nextCategory)
    goToFirstPage()
  }

  const clearFilters = () => {
    setSearch('')
    setCategory('')
    goToFirstPage()
  }

  // El botón de paginación queda al pie de la lista: se sube para leer la página nueva desde el principio.
  const changePage = (nextPage: number) => {
    setPage(nextPage)
    setSelectedPlaceId(null)
    listSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // En el celular el mapa queda arriba de la lista: se sube hasta él para ver el lugar elegido.
  const showOnMap = (placeId: string) => {
    setSelectedPlaceId(placeId)
    mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const renderList = () => {
    if (isLoading) return <LoadingIndicator message="Cargando lugares…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los lugares." onRetry={refetch} />
    if (data.total === 0) {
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
    // Página vacía con lugares en otras: useKeepPageInRange ya está pasando a la última página.
    if (places.length === 0) return <LoadingIndicator message="Cargando lugares…" />
    return (
      <>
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
        <Pagination page={page} totalPages={data.totalPages} onPageChange={changePage} />
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Lugares"
        description="Hospitales, facultades, terminales y otros destinos frecuentes de Rosario."
      />
      <div className="grid gap-6 lg:grid-cols-2">
        {/* min-w-0: sin él, la fila de categorías que se desliza ensancharía la columna y la página. */}
        <section ref={listSectionRef} aria-label="Listado de lugares" className="min-w-0 scroll-mt-4 space-y-4">
          <PlaceFilters
            search={search}
            category={category}
            onSearchChange={changeSearch}
            onCategoryChange={changeCategory}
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
