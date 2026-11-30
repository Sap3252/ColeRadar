import { MAX_LIMIT, type Place } from '@coleradar/shared'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDeleteModal, type DeleteMode } from '@/components/modals/ConfirmDeleteModal'
import { AdminPlaceItem } from '@/components/places/AdminPlaceItem'
import { Button } from '@/components/ui/button'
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

export function AdminPlacesPage() {
  // Hasta sumar la paginación se piden todos los que entran en una página de la API.
  const { data, isLoading, isError, refetch } = useListPlacesQuery({ limit: MAX_LIMIT })
  const [deletePlace, { isLoading: isDeleting }] = useDeletePlaceMutation()
  const [placeToDelete, setPlaceToDelete] = useState<Place | null>(null)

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
    if (data.data.length === 0) {
      return (
        <EmptyState
          title="Todavía no hay lugares"
          description="Cargá el primero para que aparezca en el mapa y en el buscador."
          action={<NewPlaceButton />}
        />
      )
    }
    return (
      <ul className="divide-y rounded-xl border">
        {data.data.map((place) => (
          <AdminPlaceItem key={place.id} place={place} onDelete={setPlaceToDelete} />
        ))}
      </ul>
    )
  }

  return (
    <>
      <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      <PageHeader
        title="Lugares"
        description="Los destinos que se ven en el mapa y que usa el asistente."
        actions={<NewPlaceButton />}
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
