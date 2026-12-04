import {
  ACCEPTED_IMAGE_TYPES,
  createPlaceSchema,
  MAX_IMAGE_BYTES,
  MAX_IMAGE_MEGABYTES,
  type Place,
} from '@coleradar/shared'
import { z } from 'zod'

const isAcceptedImageType = (type: string) => (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type)

// Los mismos límites que controla el backend, para avisar antes de subir.
const imageFileSchema = z
  .instanceof(File)
  .refine(({ type }) => isAcceptedImageType(type), 'La imagen tiene que ser JPG, PNG o WebP')
  .refine(({ size }) => size <= MAX_IMAGE_BYTES, `La imagen no puede pesar más de ${MAX_IMAGE_MEGABYTES} MB`)

/** "el Monumento, Monumento a la Bandera" → ["el Monumento", "Monumento a la Bandera"] */
function splitAliases(text: string): string[] {
  return text
    .split(',')
    .map((alias) => alias.trim())
    .filter(Boolean)
}

const { aliases, category, imageUrl } = createPlaceSchema.shape

// Mismas reglas que el backend, adaptadas a lo que manda el formulario:
// los alias se escriben en un solo campo y la categoría arranca vacía hasta que se elige.
// imageUrl es la imagen ya guardada, e imageFile, la que se eligió para reemplazarla: se sube al guardar.
// Al quitar la imagen, imageUrl queda en null: react-hook-form toma undefined como "volver al valor inicial".
export const placeFormSchema = createPlaceSchema.extend({
  aliases: z.string().transform(splitAliases).pipe(aliases.unwrap()),
  category: z.string().min(1, 'Elegí una categoría').pipe(category),
  imageUrl: imageUrl
    .unwrap()
    .nullish()
    .transform((url) => url ?? undefined),
  imageFile: imageFileSchema.nullable(),
})

export type PlaceFormValues = z.input<typeof placeFormSchema>
export type PlaceFormOutput = z.output<typeof placeFormSchema>

export const EMPTY_PLACE_FORM: PlaceFormValues = {
  name: '',
  aliases: '',
  category: '',
  address: '',
  lat: '',
  lng: '',
  featured: false,
  imageFile: null,
}

export function toPlaceFormValues(place: Place): PlaceFormValues {
  return {
    name: place.name,
    aliases: place.aliases.join(', '),
    category: place.category,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    featured: place.featured,
    imageUrl: place.imageUrl,
    imageFile: null,
  }
}
