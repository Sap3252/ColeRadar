const METERS_PER_KILOMETER = 1_000
/** Por debajo de esto, la distancia se redondea a cuadras de 100 m. */
const ROUNDING_STEP_METERS = 100
const kilometersFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 1 })

/** "80 m" o "1,2 km". */
export function formatDistance(meters: number): string {
  if (meters < METERS_PER_KILOMETER) return `${meters} m`
  return `${kilometersFormatter.format(meters / METERS_PER_KILOMETER)} km`
}

/** Para distancias estimadas: "unos 300 m" o "unos 1,5 km", sin una precisión que no tienen. */
export function formatApproximateDistance(meters: number): string {
  const rounded = Math.max(ROUNDING_STEP_METERS, Math.round(meters / ROUNDING_STEP_METERS) * ROUNDING_STEP_METERS)
  return `unos ${formatDistance(rounded)}`
}
