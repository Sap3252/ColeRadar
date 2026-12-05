import type { Stop } from '@coleradar/shared'

const CARDINAL_POINTS = new Set(['N', 'S', 'E', 'O', 'NE', 'NO', 'SE', 'SO'])

/** La Municipalidad manda "OCHAVA SE": se muestra "ochava SE", con el punto cardinal en mayúsculas. */
function formatStopCorner(description: string): string {
  return description
    .split(' ')
    .map((word) => (CARDINAL_POINTS.has(word) ? word : word.toLowerCase()))
    .join(' ')
}

/** "Parada 8277, ochava SE", o solo "Parada 8277" si no dice en qué esquina está. */
export function describeStop({ id, description }: Pick<Stop, 'id' | 'description'>): string {
  return description ? `Parada ${id}, ${formatStopCorner(description)}` : `Parada ${id}`
}
