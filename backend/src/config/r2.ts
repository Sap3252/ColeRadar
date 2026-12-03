import { S3Client } from '@aws-sdk/client-s3';
import { HttpError } from '../utils/HttpError.js';
import { env } from './env.js';

// Cliente de Cloudflare R2, donde se guardan las imágenes (RF-19). R2 habla el mismo protocolo que
// Amazon S3, así que se usa el SDK de S3 apuntado a la dirección de la cuenta. Se crea recién cuando se
// usa, así el servidor arranca aunque falten las variables.
const MISSING_CONFIG_MESSAGE = 'Falta configurar las variables de R2 en el servidor para subir imágenes.';

export interface R2Storage {
  client: S3Client;
  bucket: string;
  /** Dirección pública del bucket, sin barra final: la de cada imagen es <publicUrl>/<nombre>. */
  publicUrl: string;
}

let storage: R2Storage | undefined;

function createStorage(): R2Storage {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } = env;
  // env.ts ya exige que vengan todas o ninguna: alcanza con revisarlas para que TypeScript lo sepa.
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL) {
    throw new HttpError(503, MISSING_CONFIG_MESSAGE);
  }

  const client = new S3Client({
    // R2 no tiene regiones: el SDK pide una igual y R2 espera "auto".
    region: 'auto',
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    // Las versiones nuevas del SDK suman sumas de verificación que R2 no acepta en todos los pedidos:
    // así solo se mandan cuando la operación las exige.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED',
  });
  return { client, bucket: R2_BUCKET, publicUrl: R2_PUBLIC_URL };
}

export function getR2Storage(): R2Storage {
  storage ??= createStorage();
  return storage;
}
