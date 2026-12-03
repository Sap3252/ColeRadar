import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlaceForm } from '@/components/places/PlaceForm'
import type { PlaceFormOutput } from '@/components/places/placeFormSchema'
import { useUploadPlaceImage } from '@/hooks/useUploadPlaceImage'
import { PATHS } from '@/routes/paths'
import { useCreatePlaceMutation } from '@/services/placesApi'

export function NewPlacePage() {
  const navigate = useNavigate()
  const [createPlace] = useCreatePlaceMutation()
  const withUploadedImage = useUploadPlaceImage()

  const handleSubmit = async (values: PlaceFormOutput) => {
    await createPlace(await withUploadedImage(values)).unwrap()
    toast.success('Lugar creado')
    navigate(PATHS.adminPlaces)
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to={PATHS.adminPlaces}>Lugares</BackLink>
      <PageHeader title="Nuevo lugar" />
      <PlaceForm submitLabel="Crear lugar" onSubmit={handleSubmit} />
    </div>
  )
}
