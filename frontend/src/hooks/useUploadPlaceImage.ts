import { useCallback } from 'react'
import type { PlaceFormOutput } from '@/components/places/placeFormSchema'
import { useUploadImageMutation } from '@/services/uploadsApi'

/**
 * Antes de guardar un lugar, sube la imagen nueva si se eligió una y devuelve los datos con su dirección
 * en imageUrl. Se sube recién al guardar: así no quedan imágenes sueltas en R2 si se cancela el formulario.
 */
export function useUploadPlaceImage() {
  const [uploadImage] = useUploadImageMutation()

  return useCallback(
    async ({ imageFile, ...place }: PlaceFormOutput) => {
      if (!imageFile) return place
      const { url } = await uploadImage(imageFile).unwrap()
      return { ...place, imageUrl: url }
    },
    [uploadImage],
  )
}
