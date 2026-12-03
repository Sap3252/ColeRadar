import {
  MAX_PRIORITY,
  MIN_PRIORITY,
  NOTICE_SUGGESTION_SOURCES,
  NOTICE_SUGGESTION_STATUSES,
  NOTICE_TYPES,
  updateNoticeSuggestionSchema,
} from '@coleradar/shared';
import {
  ADMIN_ONLY,
  arrayOf,
  definitionRef,
  ERROR_RESPONSES,
  idPathParameter,
  jsonBodyParameter,
  jsonResponse,
  toSwaggerSchema,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';

const TAG = 'Sugerencias de avisos';
const SUGGESTION_ID = idPathParameter('Id de la sugerencia');
const SUGGESTION_NOT_FOUND = ERROR_RESPONSES.notFound('La sugerencia');

export const noticeSuggestionDocs: DocsSection = {
  tag: {
    name: TAG,
    description:
      'RF-21: desvíos que publica el Ente de la Movilidad, con un borrador de aviso armado por Claude para ' +
      'que el admin lo revise. Solo admin.',
  },
  paths: {
    '/notice-suggestions': {
      get: {
        tags: [TAG],
        summary: 'Listar las sugerencias pendientes',
        description: 'Las que el admin todavía no usó ni descartó, del desvío más nuevo al más viejo.',
        security: ADMIN_ONLY.security,
        responses: { 200: jsonResponse('Las sugerencias pendientes', arrayOf('NoticeSuggestion')), ...ADMIN_ONLY.responses },
      },
    },
    '/notice-suggestions/sync': {
      post: {
        tags: [TAG],
        summary: 'Buscar novedades del Ente',
        description:
          'Lee el documento de desvíos y el blog del Ente de la Movilidad y guarda una sugerencia por cada ' +
          'desvío nuevo, con el borrador que arma Claude. Los ya leídos no se vuelven a procesar. Puede tardar ' +
          'un par de minutos.',
        security: ADMIN_ONLY.security,
        responses: {
          200: jsonResponse('Cuántos desvíos nuevos se agregaron y cuántos fallaron', definitionRef('SyncNoticeSuggestionsResult')),
          ...ADMIN_ONLY.responses,
          502: ERROR_RESPONSES.unavailable('El sitio del Ente cambió su formato y no se pudo leer'),
          503: ERROR_RESPONSES.unavailable('El sitio del Ente no responde o falta configurar la clave de Anthropic'),
        },
      },
    },
    '/notice-suggestions/{id}': {
      get: {
        tags: [TAG],
        summary: 'Ver una sugerencia',
        security: ADMIN_ONLY.security,
        parameters: [SUGGESTION_ID],
        responses: {
          200: jsonResponse('La sugerencia', definitionRef('NoticeSuggestion')),
          ...ADMIN_ONLY.responses,
          404: SUGGESTION_NOT_FOUND,
        },
      },
      patch: {
        tags: [TAG],
        summary: 'Marcar una sugerencia como usada o descartada',
        description: 'used: se publicó un aviso con ella. dismissed: no vuelve a aparecer.',
        security: ADMIN_ONLY.security,
        parameters: [SUGGESTION_ID, jsonBodyParameter('NoticeSuggestionStatusChange')],
        responses: {
          200: jsonResponse('La sugerencia actualizada', definitionRef('NoticeSuggestion')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
          404: SUGGESTION_NOT_FOUND,
        },
      },
    },
  },
  definitions: {
    NoticeSuggestionStatusChange: toSwaggerSchema(updateNoticeSuggestionSchema),
    NoticeSuggestion: {
      type: 'object',
      required: ['id', 'source', 'sourceUrl', 'title', 'type', 'description', 'affectedLines', 'startsAt', 'endsAt', 'priority', 'place', 'status'],
      properties: {
        id: { type: 'string' },
        source: {
          type: 'string',
          enum: [...NOTICE_SUGGESTION_SOURCES],
          description: 'emr-desvios: documento de desvíos del Ente; emr-blog: nota del blog',
        },
        sourceUrl: { type: 'string', format: 'uri', description: 'Dónde ver el texto original' },
        title: { type: 'string' },
        type: { type: 'string', enum: [...NOTICE_TYPES] },
        description: { type: 'string' },
        affectedLines: { type: 'array', items: { type: 'string' }, description: 'Ya validadas contra las líneas de la Municipalidad' },
        startsAt: { type: 'string', format: 'date-time' },
        endsAt: {
          type: 'string',
          format: 'date-time',
          'x-nullable': true,
          description: 'null cuando el Ente no dice hasta cuándo ("hasta finalización")',
        },
        priority: { type: 'integer', minimum: MIN_PRIORITY, maximum: MAX_PRIORITY },
        place: {
          type: 'string',
          'x-nullable': true,
          example: 'Santiago 700',
          description: 'Dónde está el problema, para el buscador de direcciones; null si el Ente no lo dice',
        },
        status: { type: 'string', enum: [...NOTICE_SUGGESTION_STATUSES] },
      },
    },
    SyncNoticeSuggestionsResult: {
      type: 'object',
      required: ['added', 'failed'],
      properties: {
        added: { type: 'integer', description: 'Desvíos nuevos que quedaron para revisar' },
        failed: { type: 'integer', description: 'Desvíos que no se pudieron convertir en borrador; se reintentan en la próxima búsqueda' },
      },
    },
  },
};
