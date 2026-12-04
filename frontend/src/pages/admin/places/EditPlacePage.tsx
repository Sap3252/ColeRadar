import { skipToken } from '@reduxjs/toolkit/query'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlaceForm } from '@/components/places/PlaceForm'
import { toPlaceFormValues, type PlaceFormOutput } from '@/components/places/placeFormSchema'
import { useUploadPlaceImage } from '@/hooks/useUploadPlaceImage'
import { PATHS } from '@/routes/paths'
import { getApiErrorStatus } from '@/services/apiErrors'
import { useGetPlaceQuery, useUpdatePlaceMutation } from '@/services/placesApi'

export function EditPlacePage() {
  const { id } = useParams<'id'>()
  const navigate = useNavigate()
  const { data: place, isLoading, error, refetch } = useGetPlaceQuery(id ?? skipToken)
  const [updatePlace] = useUpdatePlaceMutation()
  const withUploadedImage = useUploadPlaceImage()

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando el lugar…" />
    if (getApiErrorStatus(error) === 404) {
      return <EmptyState title="Este lugar no existe o ya fue dado de baja" />
    }
    if (!id || !place) return <LoadError message="No pudimos cargar el lugar." onRetry={refetch} />

    const handleSubmit = async (values: PlaceFormOutput) => {
      const { imageUrl, ...changes } = await withUploadedImage(values)
      // Sin imagen se manda null, para que el backend quite la que había (y la borre de R2).
      await updatePlace({ id, changes: { ...changes, imageUrl: imageUrl ?? null } }).unwrap()
      toast.success('Cambios guardados')
      navigate(PATHS.adminPlaces)
    }

    return (
      <>
        <PageHeader title="Editar lugar" description={place.name} />
        {/* key: si cambia el lugar, el formulario arranca de nuevo con sus datos. */}
        <PlaceForm
          key={place.id}
          defaultValues={toPlaceFormValues(place)}
          submitLabel="Guardar cambios"
          onSubmit={handleSubmit}
        />
      </>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to={PATHS.adminPlaces}>Lugares</BackLink>
      {renderContent()}
    </div>
  )
}
