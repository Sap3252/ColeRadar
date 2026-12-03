import type { ImageContentType } from '@coleradar/shared';

// El tipo que declara el navegador (o quien arme el pedido) se puede falsear: un archivo HTML enviado
// como "image/png" quedaría público en el bucket. Por eso el formato se reconoce por los primeros bytes
// del archivo, que cada formato tiene fijos.

export interface ImageFormat {
  contentType: ImageContentType;
  extension: string;
  matches: (file: Buffer) => boolean;
}

const ascii = (text: string) => [...text].map((char) => char.charCodeAt(0));

const hasBytesAt = (file: Buffer, offset: number, bytes: number[]) =>
  bytes.every((byte, index) => file[offset + index] === byte);

const IMAGE_FORMATS: ImageFormat[] = [
  { contentType: 'image/jpeg', extension: 'jpg', matches: (file) => hasBytesAt(file, 0, [0xff, 0xd8, 0xff]) },
  {
    contentType: 'image/png',
    extension: 'png',
    matches: (file) => hasBytesAt(file, 0, [0x89, ...ascii('PNG\r\n'), 0x1a, 0x0a]),
  },
  // WebP es un contenedor RIFF: "RIFF", cuatro bytes con el tamaño y después "WEBP".
  {
    contentType: 'image/webp',
    extension: 'webp',
    matches: (file) => hasBytesAt(file, 0, ascii('RIFF')) && hasBytesAt(file, 8, ascii('WEBP')),
  },
];

/** Formato de la imagen según su contenido, o undefined si no es JPG, PNG ni WebP. */
export function detectImageFormat(file: Buffer): ImageFormat | undefined {
  return IMAGE_FORMATS.find((format) => format.matches(file));
}
