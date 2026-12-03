import { randomUUID } from 'node:crypto';
import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import type { UploadedImage } from '@coleradar/shared';
import { env } from '../../config/env.js';
import { getR2Storage } from '../../config/r2.js';
import { HttpError } from '../../utils/HttpError.js';
import { detectImageFormat } from './imageFormat.js';

// Servicio genérico de imágenes en Cloudflare R2 (RF-19): sube un archivo y devuelve su dirección
// pública, y borra una imagen a partir de esa dirección. No sabe de lugares: el módulo que guarda la
// imagen decide cuándo subir y cuándo borrar.

/** Carpeta del bucket donde quedan las imágenes. */
const IMAGES_FOLDER = 'images';

// Cada imagen tiene un nombre nuevo y nunca se reemplaza, así que el navegador la puede guardar un año.
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;
const IMMUTABLE_CACHE_CONTROL = `public, max-age=${ONE_YEAR_SECONDS}, immutable`;

const INVALID_FORMAT_MESSAGE = 'La imagen tiene que ser JPG, PNG o WebP';

export async function uploadImage(file: Buffer): Promise<UploadedImage> {
  const format = detectImageFormat(file);
  if (!format) throw new HttpError(400, INVALID_FORMAT_MESSAGE);

  const { client, bucket, publicUrl } = getR2Storage();
  const key = `${IMAGES_FOLDER}/${randomUUID()}.${format.extension}`;
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file,
      ContentType: format.contentType,
      CacheControl: IMMUTABLE_CACHE_CONTROL,
    }),
  );
  return { url: `${publicUrl}/${key}` };
}

/** Nombre de la imagen dentro del bucket, o undefined si la dirección no es de nuestro bucket. */
function findOwnImageKey(url: string): string | undefined {
  if (!env.R2_PUBLIC_URL) return undefined;

  const bucketPrefix = `${env.R2_PUBLIC_URL}/`;
  if (!url.startsWith(`${bucketPrefix}${IMAGES_FOLDER}/`)) return undefined;
  return url.slice(bucketPrefix.length);
}

/**
 * Borra la imagen de R2. imageUrl también acepta direcciones de afuera (por ejemplo, las del seed): esas
 * no se pueden borrar y se ignoran, igual que todas si R2 no está configurado.
 */
export async function deleteImage(url: string): Promise<void> {
  const key = findOwnImageKey(url);
  if (!key) return;

  const { client, bucket } = getR2Storage();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
