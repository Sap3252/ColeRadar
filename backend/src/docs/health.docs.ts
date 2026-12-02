import { jsonResponse, type DocsSection } from './swaggerSchemas.js';

const TAG = 'Salud';

export const healthDocs: DocsSection = {
  tag: { name: TAG, description: 'Para saber si el servidor y la base están andando.' },
  paths: {
    '/health': {
      get: {
        tags: [TAG],
        summary: 'Estado del servidor',
        responses: {
          200: jsonResponse('El servidor responde', {
            type: 'object',
            required: ['status', 'db'],
            properties: {
              status: { type: 'string', example: 'ok' },
              db: { type: 'string', enum: ['conectada', 'desconectada'] },
            },
          }),
        },
      },
    },
  },
};
