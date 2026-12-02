import { z } from 'zod'
import { emptyToUndefined } from './emptyValues.js'

/** Rectángulo que contiene a Rosario; fuera de él una coordenada se considera inválida. */
export const ROSARIO_BOUNDS = {
  minLat: -33.1,
  maxLat: -32.8,
  minLng: -60.85,
  maxLng: -60.55,
} as const

/** Los horarios se muestran en hora de Rosario aunque el navegador o el servidor estén en otra zona. */
export const ROSARIO_TIME_ZONE = 'America/Argentina/Buenos_Aires'

const OUTSIDE_ROSARIO_MESSAGE = 'La ubicación debe estar dentro de Rosario'

export const latitudeSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: 'La latitud es obligatoria y debe ser un número' })
    .min(ROSARIO_BOUNDS.minLat, OUTSIDE_ROSARIO_MESSAGE)
    .max(ROSARIO_BOUNDS.maxLat, OUTSIDE_ROSARIO_MESSAGE),
)

export const longitudeSchema = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: 'La longitud es obligatoria y debe ser un número' })
    .min(ROSARIO_BOUNDS.minLng, OUTSIDE_ROSARIO_MESSAGE)
    .max(ROSARIO_BOUNDS.maxLng, OUTSIDE_ROSARIO_MESSAGE),
)

export const coordinatesSchema = z.object({
  lat: latitudeSchema,
  lng: longitudeSchema,
})

export type Coordinates = z.infer<typeof coordinatesSchema>
