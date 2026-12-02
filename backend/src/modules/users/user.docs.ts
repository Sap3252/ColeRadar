import { paginationQuerySchema, ROLES, updateUserRoleSchema } from '@coleradar/shared';
import {
  ADMIN_ONLY,
  definitionRef,
  ERROR_RESPONSES,
  errorResponse,
  idPathParameter,
  jsonBodyParameter,
  jsonResponse,
  paginatedOf,
  toQueryParameters,
  toSwaggerSchema,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';

const TAG = 'Usuarios';

export const userDocs: DocsSection = {
  tag: {
    name: TAG,
    description: 'Usuarios registrados y sus roles, para el panel de administración. Solo admin.',
  },
  paths: {
    '/admin/users': {
      get: {
        tags: [TAG],
        summary: 'Listar usuarios',
        description: 'Los registrados más recientemente primero.',
        security: ADMIN_ONLY.security,
        parameters: toQueryParameters(paginationQuerySchema),
        responses: {
          200: jsonResponse('Una página de usuarios', paginatedOf('AdminUser')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
        },
      },
    },
    '/admin/users/{id}/role': {
      patch: {
        tags: [TAG],
        summary: 'Cambiar el rol de un usuario',
        description:
          'Un admin no puede cambiar su propio rol: si se lo quitara, nadie más podría devolvérselo. Así ' +
          'siempre queda al menos un admin.',
        security: ADMIN_ONLY.security,
        parameters: [idPathParameter('Id del usuario'), jsonBodyParameter('UserRoleChange')],
        responses: {
          200: jsonResponse('El usuario con el rol nuevo', definitionRef('AdminUser')),
          400: errorResponse('Datos inválidos, o el admin intentó cambiar su propio rol'),
          ...ADMIN_ONLY.responses,
          404: errorResponse('El usuario no existe'),
        },
      },
    },
  },
  definitions: {
    UserRoleChange: toSwaggerSchema(updateUserRoleSchema),
    AdminUser: {
      type: 'object',
      required: ['id', 'name', 'email', 'role', 'createdAt'],
      properties: {
        id: { type: 'string' },
        name: { type: 'string', example: 'Usuario de prueba' },
        email: { type: 'string', format: 'email', example: 'usuario@coleradar.com' },
        role: { type: 'string', enum: [...ROLES], description: 'admin puede entrar al panel de administración' },
        createdAt: { type: 'string', format: 'date-time', description: 'Cuándo se registró' },
      },
    },
  },
};
