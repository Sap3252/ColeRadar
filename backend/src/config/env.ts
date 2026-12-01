import 'dotenv/config';
import { MUNICIPAL_API_BASE_URL } from '@coleradar/shared';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().min(1, 'Falta MONGODB_URI'),
  FRONTEND_URL: z.url(),
  BETTER_AUTH_SECRET: z.string().min(32, 'BETTER_AUTH_SECRET debe tener al menos 32 caracteres'),
  BETTER_AUTH_URL: z.url(),
  // Dirección de la API municipal; si no se define, la oficial. La API no les responde a los servidores
  // en la nube, así que en producción se usa la copia de npm run sync:transit (ver transit.service).
  // Vacía cuenta como no definida, y la barra final se quita para poder sumarle las rutas ("/lineas").
  MUNICIPAL_API_URL: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z
      .url()
      .default(MUNICIPAL_API_BASE_URL)
      .transform((url) => url.replace(/\/+$/, '')),
  ),
  // Clave de la API de Anthropic: con ella el LLM arma los borradores de avisos con los desvíos del Ente.
  // El servidor arranca sin ella; solo falla "Buscar novedades".
  ANTHROPIC_API_KEY: z.preprocess((value) => (value === '' ? undefined : value), z.string().optional()),
  // Solo las usa el seed (npm run seed); el servidor arranca sin ellas.
  SEED_ADMIN_PASSWORD: z.string().min(8, 'SEED_ADMIN_PASSWORD debe tener al menos 8 caracteres').optional(),
  SEED_USER_PASSWORD: z.string().min(8, 'SEED_USER_PASSWORD debe tener al menos 8 caracteres').optional(),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Variables de entorno inválidas:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
