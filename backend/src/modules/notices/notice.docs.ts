import {
  createNoticeSchema,
  MAX_PRIORITY,
  MIN_PRIORITY,
  noticeLocationSchema,
  NOTICE_TYPES,
  paginationQuerySchema,
  updateNoticeSchema,
} from '@coleradar/shared';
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
import { deleteNoticeQuerySchema, listNoticesQuerySchema } from './notice.schema.js';

const TAG = 'Avisos';
const NOTICE_ID = idPathParameter('Id del aviso');
const NOTICE_NOT_FOUND = ERROR_RESPONSES.notFound('El aviso');

export const noticeDocs: DocsSection = {
  tag: { name: TAG, description: 'Avisos de servicio (desvíos, cortes, refuerzos, paros). Lectura pública; escritura solo admin.' },
  paths: {
    '/notices': {
      get: {
        tags: [TAG],
        summary: 'Listar avisos',
        description:
          'Solo los activos (no dados de baja), del más importante al menos. Con current=true, solo los ' +
          'vigentes: ya empezaron y no terminaron. Con line, solo los que afectan a esa línea.',
        parameters: toQueryParameters(listNoticesQuerySchema),
        responses: {
          200: jsonResponse('Una página de avisos', paginatedOf('Notice')),
          400: ERROR_RESPONSES.badRequest,
        },
      },
      post: {
        tags: [TAG],
        summary: 'Crear un aviso',
        security: ADMIN_ONLY.security,
        parameters: [jsonBodyParameter('NoticeInput')],
        responses: {
          201: jsonResponse('El aviso creado', definitionRef('Notice')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
        },
      },
    },
    '/notices/deactivated': {
      get: {
        tags: [TAG],
        summary: 'Listar avisos dados de baja',
        description:
          'Los que tienen baja lógica (active=false), para recuperarlos o borrarlos del todo. Los dados de baja ' +
          'hace menos tiempo, primero.',
        security: ADMIN_ONLY.security,
        parameters: toQueryParameters(paginationQuerySchema),
        responses: {
          200: jsonResponse('Una página de avisos dados de baja', paginatedOf('Notice')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
        },
      },
    },
    '/notices/{id}/restore': {
      patch: {
        tags: [TAG],
        summary: 'Recuperar un aviso dado de baja',
        description: 'Deshace la baja lógica: el aviso vuelve a verse tal como estaba, sin deletedAt.',
        security: ADMIN_ONLY.security,
        parameters: [NOTICE_ID],
        responses: {
          200: jsonResponse('El aviso recuperado', definitionRef('Notice')),
          ...ADMIN_ONLY.responses,
          404: errorResponse('El aviso no existe o no está dado de baja'),
        },
      },
    },
    '/notices/{id}': {
      get: {
        tags: [TAG],
        summary: 'Ver un aviso',
        parameters: [NOTICE_ID],
        responses: { 200: jsonResponse('El aviso', definitionRef('Notice')), 404: NOTICE_NOT_FOUND },
      },
      patch: {
        tags: [TAG],
        summary: 'Editar un aviso',
        description: 'Se mandan solo los campos que cambian.',
        security: ADMIN_ONLY.security,
        parameters: [NOTICE_ID, jsonBodyParameter('NoticeChanges')],
        responses: {
          200: jsonResponse('El aviso actualizado', definitionRef('Notice')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
          404: NOTICE_NOT_FOUND,
        },
      },
      delete: {
        tags: [TAG],
        summary: 'Dar de baja un aviso',
        description:
          'Por defecto es una baja lógica: el aviso queda guardado con active=false y deletedAt, y deja de ' +
          'verse. Con hard=true se borra de la base (baja física).',
        security: ADMIN_ONLY.security,
        parameters: [NOTICE_ID, ...toQueryParameters(deleteNoticeQuerySchema)],
        responses: { 204: { description: 'Aviso dado de baja' }, ...ADMIN_ONLY.responses, 404: NOTICE_NOT_FOUND },
      },
    },
  },
  definitions: {
    NoticeInput: toSwaggerSchema(createNoticeSchema),
    NoticeChanges: toSwaggerSchema(updateNoticeSchema),
    Notice: {
      type: 'object',
      required: ['id', 'title', 'description', 'type', 'affectedLines', 'startsAt', 'priority', 'active', 'createdBy', 'createdAt', 'updatedAt'],
      properties: {
        id: { type: 'string' },
        title: { type: 'string', example: 'Desvío de la 102 Rojo por obras en calle Polledo' },
        description: { type: 'string' },
        type: { type: 'string', enum: [...NOTICE_TYPES] },
        affectedLines: { type: 'array', items: { type: 'string' }, example: ['102 ROJO'] },
        startsAt: { type: 'string', format: 'date-time' },
        endsAt: { type: 'string', format: 'date-time', description: 'No viene si el aviso no tiene fecha de fin' },
        priority: { type: 'integer', minimum: MIN_PRIORITY, maximum: MAX_PRIORITY, description: `${MAX_PRIORITY} es la más alta` },
        location: {
          ...toSwaggerSchema(noticeLocationSchema),
          description: 'Dónde está el problema; se marca en el mapa de cada línea afectada. No viene si no tiene',
        },
        active: { type: 'boolean', description: 'false si se dio de baja (baja lógica)' },
        createdBy: { type: 'string', description: 'Id del admin que lo publicó' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
        deletedAt: { type: 'string', format: 'date-time', description: 'Cuándo se dio de baja' },
      },
    },
  },
};
