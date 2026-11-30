import { z } from 'zod';

/** Parámetro de la URL que solo acepta "true" o "false" y lo convierte en booleano. */
export const booleanQueryParam = (name: string) =>
  z
    .enum(['true', 'false'], { error: `${name} debe ser true o false` })
    .transform((value) => value === 'true');
