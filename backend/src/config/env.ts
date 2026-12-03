import 'dotenv/config';
import { emptyToUndefined, MUNICIPAL_API_BASE_URL } from '@coleradar/shared';
import { z } from 'zod';

/** Variable que puede no estar; vacía en el .env cuenta como no definida. */
const optionalText = z.preprocess(emptyToUndefined, z.string().optional());

const R2_VARIABLES = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET', 'R2_PUBLIC_URL'] as const;

const envSchema = z
  .object({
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
      emptyToUndefined,
      z
        .url()
        .default(MUNICIPAL_API_BASE_URL)
        .transform((url) => url.replace(/\/+$/, '')),
    ),
    // Clave de la API de Anthropic: con ella el LLM arma los borradores de avisos con los desvíos del Ente.
    // El servidor arranca sin ella; solo falla "Buscar novedades".
    ANTHROPIC_API_KEY: optionalText,
    // Credenciales del cliente OAuth de Google (console.cloud.google.com) para "Continuar con Google".
    // Sin ellas el servidor arranca igual y solo queda el inicio de sesión con email y contraseña.
    GOOGLE_CLIENT_ID: optionalText,
    GOOGLE_CLIENT_SECRET: optionalText,
    // Cloudflare R2 (dash.cloudflare.com > R2) para subir las imágenes de los lugares. Sin ellas el servidor
    // arranca igual y solo falla la subida. R2_PUBLIC_URL es la dirección pública del bucket; la barra final
    // se quita para poder sumarle el nombre de cada imagen.
    R2_ACCOUNT_ID: optionalText,
    R2_ACCESS_KEY_ID: optionalText,
    R2_SECRET_ACCESS_KEY: optionalText,
    R2_BUCKET: optionalText,
    R2_PUBLIC_URL: z.preprocess(
      emptyToUndefined,
      z
        .url()
        .transform((url) => url.replace(/\/+$/, ''))
        .optional(),
    ),
    // Solo las usa el seed (npm run seed); el servidor arranca sin ellas.
    SEED_ADMIN_PASSWORD: z.string().min(8, 'SEED_ADMIN_PASSWORD debe tener al menos 8 caracteres').optional(),
    SEED_USER_PASSWORD: z.string().min(8, 'SEED_USER_PASSWORD debe tener al menos 8 caracteres').optional(),
  })
  .refine(({ GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET }) => !GOOGLE_CLIENT_ID === !GOOGLE_CLIENT_SECRET, {
    message: 'GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET van juntas: cargá las dos o ninguna',
    path: ['GOOGLE_CLIENT_SECRET'],
  })
  .refine(
    (vars) => {
      const definedCount = R2_VARIABLES.filter((name) => vars[name] !== undefined).length;
      return definedCount === 0 || definedCount === R2_VARIABLES.length;
    },
    {
      message: `Las variables de R2 van juntas: cargá todas (${R2_VARIABLES.join(', ')}) o ninguna`,
      path: ['R2_PUBLIC_URL'],
    },
  );

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Variables de entorno inválidas:', z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
