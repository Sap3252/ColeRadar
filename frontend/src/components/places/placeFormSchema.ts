import { createPlaceSchema, type Place } from '@coleradar/shared'
import { z } from 'zod'

/** "el Monumento, Monumento a la Bandera" → ["el Monumento", "Monumento a la Bandera"] */
function splitAliases(text: string): string[] {
  return text
    .split(',')
    .map((alias) => alias.trim())
    .filter(Boolean)
}

const { aliases, category } = createPlaceSchema.shape

// Mismas reglas que el backend, adaptadas a lo que manda el formulario:
// los alias se escriben en un solo campo y la categoría arranca vacía hasta que se elige.
export const placeFormSchema = createPlaceSchema.extend({
  aliases: z.string().transform(splitAliases).pipe(aliases.unwrap()),
  category: z.string().min(1, 'Elegí una categoría').pipe(category),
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
  }
}
