import { adminSessionsQuerySchema } from '@coleradar/shared';
import {
  ADMIN_ONLY,
  ERROR_RESPONSES,
  errorResponse,
  idPathParameter,
  jsonResponse,
  paginatedOf,
  toQueryParameters,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';

const TAG = 'Sesiones';

export const sessionDocs: DocsSection = {
  tag: {
    name: TAG,
    description: 'Sesiones abiertas de los usuarios, para verlas y cerrarlas desde el panel. Solo admin.',
  },
  paths: {
    '/admin/sessions': {
      get: {
        tags: [TAG],
        summary: 'Listar sesiones abiertas',
        description: 'Las que no vencieron, las más nuevas primero. Con userId, solo las de ese usuario.',
        security: ADMIN_ONLY.security,
        parameters: toQueryParameters(adminSessionsQuerySchema),
        responses: {
          200: jsonResponse('Una página de sesiones', paginatedOf('AdminSession')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
        },
      },
    },
    '/admin/sessions/{id}': {
      delete: {
        tags: [TAG],
        summary: 'Cerrar una sesión',
        description:
          'El navegador de esa sesión deja de estar logueado en su próximo pedido. La sesión propia no se ' +
          'cierra acá, sino con "Salir".',
        security: ADMIN_ONLY.security,
        parameters: [idPathParameter('Id de la sesión')],
        responses: {
          204: { description: 'Sesión cerrada' },
          400: errorResponse('Es la sesión del mismo admin que la quiere cerrar'),
          ...ADMIN_ONLY.responses,
          404: errorResponse('La sesión no existe o ya se cerró'),
        },
      },
    },
  },
  definitions: {
    AdminSession: {
      type: 'object',
      required: ['id', 'user', 'createdAt', 'expiresAt', 'ipAddress', 'userAgent', 'isCurrent'],
      properties: {
        id: { type: 'string' },
        user: {
          type: 'object',
          required: ['id', 'name', 'email'],
          properties: {
            id: { type: 'string' },
            name: { type: 'string', example: 'Usuario de prueba' },
            email: { type: 'string', example: 'usuario@coleradar.com' },
          },
        },
        createdAt: { type: 'string', format: 'date-time', description: 'Cuándo inició sesión' },
        expiresAt: { type: 'string', format: 'date-time', description: 'Cuándo vence si no se cierra antes' },
        ipAddress: { type: 'string', 'x-nullable': true },
        userAgent: { type: 'string', 'x-nullable': true, description: 'Navegador y sistema desde donde entró' },
        isCurrent: { type: 'boolean', description: 'Es la sesión del admin que hace el pedido' },
      },
    },
  },
};
