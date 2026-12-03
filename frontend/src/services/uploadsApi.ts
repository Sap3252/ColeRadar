import { IMAGE_FIELD_NAME, type UploadedImage } from '@coleradar/shared'
import { api } from './api'

export const uploadsApi = api.injectEndpoints({
  endpoints: (build) => ({
    /** Sube la imagen a R2 y devuelve su dirección pública, para guardarla en imageUrl. */
    uploadImage: build.mutation<UploadedImage, File>({
      query: (file) => {
        // Con FormData, el navegador arma el multipart/form-data y su encabezado solo.
        const body = new FormData()
        body.append(IMAGE_FIELD_NAME, file)
        return { url: '/uploads/images', method: 'POST', body }
      },
    }),
  }),
})

export const { useUploadImageMutation } = uploadsApi
