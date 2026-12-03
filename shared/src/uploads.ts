// Imágenes que se suben al almacenamiento externo (Cloudflare R2, RF-19). Los límites están acá para que
// el navegador los controle antes de subir, y el backend los vuelve a controlar al recibir.

/** Tamaño máximo de una imagen, en MB para los mensajes y en bytes para controlarlo. */
export const MAX_IMAGE_MEGABYTES = 2
export const MAX_IMAGE_BYTES = MAX_IMAGE_MEGABYTES * 1024 * 1024

/** Formatos aceptados; sirve también como accept del <input type="file">. */
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export type ImageContentType = (typeof ACCEPTED_IMAGE_TYPES)[number]

/** Nombre del campo del formulario (multipart/form-data) que lleva la imagen. */
export const IMAGE_FIELD_NAME = 'image'

/** Respuesta de POST /api/uploads/images: la dirección pública de la imagen, para guardarla en imageUrl. */
export interface UploadedImage {
  url: string
}
