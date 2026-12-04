import { createPlaceSchema, paginationQuerySchema, PLACE_CATEGORIES, updatePlaceSchema } from '@coleradar/shared';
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
import { deletePlaceQuerySchema, listPlacesQuerySchema } from './place.schema.js';

const TAG = 'Lugares';
const PLACE_ID = idPathParameter('Id del lugar');
const PLACE_NOT_FOUND = ERROR_RESPONSES.notFound('El lugar');
const DUPLICATE_NAME = errorResponse('Ya existe otro lugar activo con ese nombre');

export const placeDocs: DocsSection = {
  tag: {
    name: TAG,
    description:
      'Lugares de interés de Rosario (hospitales, facultades, terminales…) para buscarlos y planificar cómo ' +
      'llegar. Lectura pública; escritura solo admin.',
  },
  paths: {
    '/places': {
      get: {
        tags: [TAG],
        summary: 'Listar lugares',
        description:
          'Solo los activos (no dados de baja): primero los destacados y, dentro de cada grupo, por nombre. ' +
          'search busca en el nombre y en los alias sin distinguir mayúsculas ni tildes ("alvarez" encuentra ' +
          '"Clemente Álvarez").',
        parameters: toQueryParameters(listPlacesQuerySchema),
        responses: {
          200: jsonResponse('Una página de lugares', paginatedOf('Place')),
          400: ERROR_RESPONSES.badRequest,
        },
      },
      post: {
        tags: [TAG],
        summary: 'Crear un lugar',
        description:
          'Las coordenadas tienen que estar dentro de Rosario. Si el lugar no se puede guardar, la imagen de ' +
          'imageUrl se borra de R2 (salvo que la use otro lugar).',
        security: ADMIN_ONLY.security,
        parameters: [jsonBodyParameter('PlaceInput')],
        responses: {
          201: jsonResponse('El lugar creado', definitionRef('Place')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
          409: DUPLICATE_NAME,
        },
      },
    },
    '/places/deactivated': {
      get: {
        tags: [TAG],
        summary: 'Listar lugares dados de baja',
        description:
          'Los que tienen baja lógica (active=false), para recuperarlos o borrarlos del todo. Los dados de baja ' +
          'hace menos tiempo, primero.',
        security: ADMIN_ONLY.security,
        parameters: toQueryParameters(paginationQuerySchema),
        responses: {
          200: jsonResponse('Una página de lugares dados de baja', paginatedOf('Place')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
        },
      },
    },
    '/places/{id}/restore': {
      patch: {
        tags: [TAG],
        summary: 'Recuperar un lugar dado de baja',
        description:
          'Deshace la baja lógica: el lugar vuelve a verse con todos sus datos, imagen incluida. Si mientras ' +
          'tanto se cargó otro lugar activo con el mismo nombre, responde 409.',
        security: ADMIN_ONLY.security,
        parameters: [PLACE_ID],
        responses: {
          200: jsonResponse('El lugar recuperado', definitionRef('Place')),
          ...ADMIN_ONLY.responses,
          404: errorResponse('El lugar no existe o no está dado de baja'),
          409: DUPLICATE_NAME,
        },
      },
    },
    '/places/{id}': {
      get: {
        tags: [TAG],
        summary: 'Ver un lugar',
        parameters: [PLACE_ID],
        responses: { 200: jsonResponse('El lugar', definitionRef('Place')), 404: PLACE_NOT_FOUND },
      },
      patch: {
        tags: [TAG],
        summary: 'Editar un lugar',
        description:
          'Se mandan solo los campos que cambian. imageUrl null quita la imagen. La imagen reemplazada o ' +
          'quitada se borra de R2, y también la nueva si el cambio no se puede guardar (en los dos casos, ' +
          'salvo que la use otro lugar).',
        security: ADMIN_ONLY.security,
        parameters: [PLACE_ID, jsonBodyParameter('PlaceChanges')],
        responses: {
          200: jsonResponse('El lugar actualizado', definitionRef('Place')),
          400: ERROR_RESPONSES.badRequest,
          ...ADMIN_ONLY.responses,
          404: PLACE_NOT_FOUND,
          409: DUPLICATE_NAME,
        },
      },
      delete: {
        tags: [TAG],
        summary: 'Dar de baja un lugar',
        description:
          'Por defecto es una baja lógica: el lugar queda guardado con active=false y deja de verse. Con ' +
          'hard=true se borra de la base (baja física), también si ya estaba dado de baja, junto con su ' +
          'imagen de R2 (salvo que la use otro lugar).',
        security: ADMIN_ONLY.security,
        parameters: [PLACE_ID, ...toQueryParameters(deletePlaceQuerySchema)],
        responses: { 204: { description: 'Lugar dado de baja' }, ...ADMIN_ONLY.responses, 404: PLACE_NOT_FOUND },
      },
    },
  },
  definitions: {
    PlaceInput: toSwaggerSchema(createPlaceSchema),
    PlaceChanges: toSwaggerSchema(updatePlaceSchema),
    Place: {
      type: 'object',
      required: ['id', 'name', 'aliases', 'category', 'address', 'lat', 'lng', 'featured', 'active', 'createdAt', 'updatedAt'],
      properties: {
        id: { type: 'string' },
        name: { type: 'string', example: 'Monumento Nacional a la Bandera' },
        aliases: {
          type: 'array',
          items: { type: 'string' },
          example: ['el Monumento'],
          description: 'Otros nombres con los que lo busca la gente y el asistente',
        },
        category: { type: 'string', enum: [...PLACE_CATEGORIES] },
        address: { type: 'string', example: 'Santa Fe 581' },
        lat: { type: 'number', example: -32.9475929 },
        lng: { type: 'number', example: -60.6308162 },
        imageUrl: { type: 'string', format: 'uri', description: 'No viene si el lugar no tiene imagen' },
        featured: { type: 'boolean', description: 'Los destacados aparecen primero' },
        active: { type: 'boolean', description: 'false si se dio de baja (baja lógica)' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
  },
};
