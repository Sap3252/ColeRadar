import type { PlaceCategory } from '@coleradar/shared'

/** Cómo se muestra cada categoría: en la API viajan sin acentos ni mayúsculas. */
export const PLACE_CATEGORY_LABELS: Record<PlaceCategory, string> = {
  salud: 'Salud',
  educacion: 'Educación',
  transporte: 'Transporte',
  cultura: 'Cultura',
  deporte: 'Deporte',
  gobierno: 'Gobierno',
  otro: 'Otro',
}
