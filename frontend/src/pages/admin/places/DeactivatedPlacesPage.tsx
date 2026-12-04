import { DEFAULT_LIMIT, type Place } from '@coleradar/shared'
import { useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal'
import { DeactivatedPlaceItem } from '@/components/places/DeactivatedPlaceItem'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import {
  useDeletePlaceMutation,
  useListDeactivatedPlacesQuery,
  useRestorePlaceMutation,
} from '@/services/placesApi'

export function DeactivatedPlacesPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading, isFetching, isError, refetch } = useListDeactivatedPlacesQuery({
    page,
    limit: DEFAULT_LIMIT,
  })
  const [restorePlace, { isLoading: isRestoring, originalArgs: restoringId }] = useRestorePlaceMutation()
  const [deletePlace, { isLoading: isDeleting }] = useDeletePlaceMutation()
  const [placeToDelete, setPlaceToDelete] = useState<Place | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  const handleRestore = async (place: Place) => {
    try {
      await restorePlace(place.id).unwrap()
      toast.success(`«${place.name}» se ve de nuevo en la vista pública`)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const handleConfirmDelete = async () => {
    if (!placeToDelete) return
    try {
      await deletePlace({ id: placeToDelete.id, hard: true }).unwrap()
      toast.success('Lugar eliminado definitivamente')
      setPlaceToDelete(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando lugares dados de baja…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los lugares dados de baja." onRetry={refetch} />
    if (data.total === 0) {
      return (
        <EmptyState
          title="No hay lugares dados de baja"
          description="Cuando des de baja un lugar, va a aparecer acá para recuperarlo o eliminarlo."
        />
      )
    }
    // Página vacía con lugares en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando lugares dados de baja…" />
    return (
      <>
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((place) => (
            <DeactivatedPlaceItem
              key={place.id}
              place={place}
              isRestoring={isRestoring && restoringId === place.id}
              onRestore={handleRestore}
              onDelete={setPlaceToDelete}
            />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      <BackLink to={PATHS.adminPlaces}>Lugares</BackLink>
      <PageHeader
        title="Lugares dados de baja"
        description="No se ven en la vista pública ni los usa el asistente. Los dados de baja más recientes, primero."
      />
      {renderContent()}
      <ConfirmDeleteModal
        isOpen={placeToDelete !== null}
        itemName={placeToDelete?.name ?? ''}
        isDeleting={isDeleting}
        canDeactivate={false}
        onCancel={() => setPlaceToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
