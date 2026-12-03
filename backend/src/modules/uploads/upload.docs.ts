import { IMAGE_FIELD_NAME, MAX_IMAGE_MEGABYTES } from '@coleradar/shared';
import {
  ADMIN_ONLY,
  ERROR_RESPONSES,
  errorResponse,
  jsonResponse,
  definitionRef,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';

const TAG = 'Imágenes';

export const uploadDocs: DocsSection = {
  tag: {
    name: TAG,
    description: 'Imágenes guardadas en Cloudflare R2. La API guarda solo su dirección (por ejemplo, en imageUrl).',
  },
  paths: {
    '/uploads/images': {
      post: {
        tags: [TAG],
        summary: 'Subir una imagen',
        description:
          `JPG, PNG o WebP de hasta ${MAX_IMAGE_MEGABYTES} MB. El formato se reconoce por el contenido del ` +
          'archivo, no por su nombre. Devuelve la dirección pública, para guardarla en el imageUrl del lugar.',
        security: ADMIN_ONLY.security,
        consumes: ['multipart/form-data'],
        parameters: [
          { name: IMAGE_FIELD_NAME, in: 'formData', type: 'file', required: true, description: 'La imagen' },
        ],
        responses: {
          201: jsonResponse('Imagen subida', definitionRef('UploadedImage')),
          400: errorResponse('Falta la imagen o no es JPG, PNG ni WebP'),
          ...ADMIN_ONLY.responses,
          413: errorResponse(`La imagen pesa más de ${MAX_IMAGE_MEGABYTES} MB`),
          503: ERROR_RESPONSES.unavailable('Faltan las variables de R2 en el servidor'),
        },
      },
    },
  },
  definitions: {
    UploadedImage: {
      type: 'object',
      required: ['url'],
      properties: {
        url: {
          type: 'string',
          format: 'uri',
          example: 'https://pub-0123456789abcdef.r2.dev/images/5f1c2a9e-8d3b-4c7a-9e2f-1a2b3c4d5e6f.jpg',
        },
      },
    },
  },
};
