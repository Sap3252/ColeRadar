import { DEFAULT_LIMIT, type Place } from '@coleradar/shared'
import { Archive, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { ConfirmDeleteModal, type DeleteMode } from '@/components/modals/ConfirmDeleteModal'
import { AdminPlaceItem } from '@/components/places/AdminPlaceItem'
import { Button } from '@/components/ui/button'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useDeletePlaceMutation, useListPlacesQuery } from '@/services/placesApi'

const DELETED_MESSAGES: Record<DeleteMode, string> = {
  soft: 'Lugar dado de baja',
  hard: 'Lugar eliminado definitivamente',
}

function NewPlaceButton() {
  return (
    <Button asChild>
      <Link to={PATHS.adminNewPlace}>
        <Plus aria-hidden />
        Nuevo lugar
      </Link>
    </Button>
  )
}

function DeactivatedPlacesButton() {
  return (
    <Button asChild variant="outline">
      <Link to={PATHS.adminDeactivatedPlaces}>
        <Archive aria-hidden />
        Dados de baja
      </Link>
    </Button>
  )
}

export function AdminPlacesPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading, isFetching, isError, refetch } = useListPlacesQuery({ page, limit: DEFAULT_LIMIT })
  const [deletePlace, { isLoading: isDeleting }] = useDeletePlaceMutation()
  const [placeToDelete, setPlaceToDelete] = useState<Place | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  const handleConfirmDelete = async (mode: DeleteMode) => {
    if (!placeToDelete) return
    try {
      await deletePlace({ id: placeToDelete.id, hard: mode === 'hard' }).unwrap()
      toast.success(DELETED_MESSAGES[mode])
      setPlaceToDelete(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando lugares…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los lugares." onRetry={refetch} />
    if (data.total === 0) {
      return (
        <EmptyState
          title="Todavía no hay lugares"
          description="Cargá el primero para que aparezca en el mapa y en el buscador."
          action={<NewPlaceButton />}
        />
      )
    }
    // Página vacía con lugares en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando lugares…" />
    return (
      <>
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((place) => (
            <AdminPlaceItem key={place.id} place={place} onDelete={setPlaceToDelete} />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      <PageHeader
        title="Lugares"
        description="Los destinos que se ven en el mapa y que usa el asistente."
        actions={
          <>
            <DeactivatedPlacesButton />
            <NewPlaceButton />
          </>
        }
      />
      {renderContent()}
      <ConfirmDeleteModal
        isOpen={placeToDelete !== null}
        itemName={placeToDelete?.name ?? ''}
        isDeleting={isDeleting}
        onCancel={() => setPlaceToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
