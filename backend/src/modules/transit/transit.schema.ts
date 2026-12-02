import { latitudeSchema, longitudeSchema } from '@coleradar/shared';
import { z } from 'zod';

const DEFAULT_RADIUS_METERS = 500;
const MIN_RADIUS_METERS = 50;
const MAX_RADIUS_METERS = 2_000;

/** GET /api/transit/stops/near?lat=&lng=&radius= */
export const nearbyStopsQuerySchema = z.object({
  // Los mismos esquemas de shared: rechazan una ubicación fuera de Rosario.
  lat: latitudeSchema.describe('Latitud del punto, dentro de Rosario'),
  lng: longitudeSchema.describe('Longitud del punto, dentro de Rosario'),
  radius: z.coerce
    .number({ error: 'El radio debe ser un número de metros' })
    .int('El radio debe ser un número entero de metros')
    .min(MIN_RADIUS_METERS, `El radio mínimo es de ${MIN_RADIUS_METERS} metros`)
    .max(MAX_RADIUS_METERS, `El radio máximo es de ${MAX_RADIUS_METERS} metros`)
    .default(DEFAULT_RADIUS_METERS)
    .describe('Distancia máxima en metros'),
});
