import { coordinatesSchema, ROUTE_DIRECTIONS, stopReportInputSchema } from '@coleradar/shared';
import {
  ADMIN_ONLY,
  arrayOf,
  definitionRef,
  ERROR_RESPONSES,
  errorResponse,
  idPathParameter,
  jsonBodyParameter,
  jsonResponse,
  SESSION_REQUIRED,
  toQueryParameters,
  toSwaggerSchema,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';
import { DETOUR_DURATION_MINUTES, MIN_NOT_PASSED_VOTES, VOTE_WINDOW_MINUTES } from './stopReport.service.js';
import { nearbyStopsQuerySchema } from './transit.schema.js';
import { NEARBY_STOPS_LIMIT } from './transit.service.js';

const TAG = 'Transporte';
const LINE_NOT_FOUND = ERROR_RESPONSES.notFound('La línea');
const STOP_NOT_FOUND = ERROR_RESPONSES.notFound('La parada');

const routeStopProperties = {
  id: { type: 'string', description: 'Número de parada', example: '2434' },
  name: { type: 'string', description: 'Esquina', example: 'JUAN A. MAZA y NUÑEZ' },
  description: { type: 'string', description: 'Ochava, distingue las paradas de una misma esquina', example: 'OCHAVA NO' },
  location: definitionRef('Coordinates'),
};

const POSSIBLE_DETOUR_RULE =
  `Con al menos ${MIN_NOT_PASSED_VOTES} votos "no pasó" en los últimos ${VOTE_WINDOW_MINUTES} minutos, y más ` +
  `que los "sí pasó", la línea queda marcada como posible desvío en esa parada durante ` +
  `${DETOUR_DURATION_MINUTES} minutos. Si los "sí pasó" la superan, la marca se levanta antes.`;

const possibleDetourProperties = {
  line: { type: 'string', example: '112 NEGRO' },
  until: { type: 'string', format: 'date-time', description: 'Hasta cuándo dura la marca' },
};

const stopProperties = {
  ...routeStopProperties,
  lines: { type: 'array', items: { type: 'string' }, description: 'Líneas que pasan por la parada', example: ['153 NEGRO'] },
};

export const transitDocs: DocsSection = {
  tag: {
    name: TAG,
    description:
      'Líneas, recorridos y paradas de la Municipalidad de Rosario, desde la copia en Mongo (npm run ' +
      'sync:transit). Públicos. Los arribos y el planificador no pasan por la API: el navegador los pide ' +
      'directo a la Municipalidad. También los votos de "¿Pasó el colectivo?" (RF-20), que piden sesión.',
  },
  paths: {
    '/transit/lines': {
      get: {
        tags: [TAG],
        summary: 'Listar las líneas',
        responses: { 200: jsonResponse('Todas las líneas', arrayOf('Line')) },
      },
    },
    '/transit/lines/{id}': {
      get: {
        tags: [TAG],
        summary: 'Ver el recorrido de una línea',
        description: 'El recorrido de ida y de vuelta, con las paradas en el orden en que pasa el colectivo.',
        parameters: [idPathParameter('Id de la línea en la API municipal')],
        responses: { 200: jsonResponse('El recorrido', definitionRef('LineRoute')), 404: LINE_NOT_FOUND },
      },
    },
    '/transit/stops/near': {
      get: {
        tags: [TAG],
        summary: 'Buscar paradas cercanas',
        description: `Las paradas a menos de radius metros del punto, de la más cercana a la más lejana (hasta ${NEARBY_STOPS_LIMIT}).`,
        parameters: toQueryParameters(nearbyStopsQuerySchema),
        responses: {
          200: jsonResponse('Las paradas cercanas', arrayOf('NearbyStop')),
          400: ERROR_RESPONSES.badRequest,
          503: ERROR_RESPONSES.unavailable('Todavía no se copiaron las paradas a la base'),
        },
      },
    },
    '/transit/stops/{id}': {
      get: {
        tags: [TAG],
        summary: 'Ver una parada',
        parameters: [idPathParameter('Número de parada')],
        responses: { 200: jsonResponse('La parada', definitionRef('Stop')), 404: STOP_NOT_FOUND },
      },
    },
    '/transit/stops/{id}/reports': {
      get: {
        tags: [TAG],
        summary: 'Ver los posibles desvíos de una parada',
        description:
          `RF-20, "¿Pasó el colectivo?". Las líneas de la parada marcadas como posible desvío y hasta cuándo: ` +
          `el navegador las cruza con los arribos y las muestra deshabilitadas. ${POSSIBLE_DETOUR_RULE}`,
        parameters: [idPathParameter('Número de parada')],
        responses: { 200: jsonResponse('Las marcas activas', arrayOf('PossibleDetour')), 404: STOP_NOT_FOUND },
      },
      post: {
        tags: [TAG],
        summary: 'Votar si pasó el colectivo',
        description:
          `Solo para logueados: un voto por usuario, parada y línea cada ${VOTE_WINDOW_MINUTES} minutos, con ` +
          `un límite de votos seguidos. ${POSSIBLE_DETOUR_RULE}`,
        security: SESSION_REQUIRED,
        parameters: [idPathParameter('Número de parada'), jsonBodyParameter('StopReportInput')],
        responses: {
          201: jsonResponse('Voto guardado: así quedaron las marcas de la parada', arrayOf('PossibleDetour')),
          400: errorResponse('Datos inválidos, o la línea no pasa por esa parada'),
          401: ERROR_RESPONSES.unauthorized,
          404: STOP_NOT_FOUND,
          409: errorResponse(`Ya votó por esa línea en esa parada en los últimos ${VOTE_WINDOW_MINUTES} minutos`),
          429: errorResponse('Votó muchas veces seguidas'),
        },
      },
    },
    '/transit/possible-detours': {
      get: {
        tags: [TAG],
        summary: 'Ver todos los posibles desvíos',
        description:
          'Para el panel de avisos: todas las marcas activas, la más nueva primero, para que el admin decida ' +
          'si publica un aviso. Solo admin.',
        security: ADMIN_ONLY.security,
        responses: {
          200: jsonResponse('Las marcas activas', arrayOf('AdminPossibleDetour')),
          ...ADMIN_ONLY.responses,
        },
      },
    },
  },
  definitions: {
    Coordinates: toSwaggerSchema(coordinatesSchema),
    Line: {
      type: 'object',
      required: ['id', 'company', 'name'],
      properties: {
        id: { type: 'string', example: '1' },
        company: { type: 'string', example: 'ROSARIO BUS' },
        name: { type: 'string', example: '101 NEGRO' },
        color: { type: 'string', description: 'Color de la línea, si la Municipalidad lo publica' },
      },
    },
    RouteStop: { type: 'object', required: ['id', 'name', 'location'], properties: routeStopProperties },
    Stop: { type: 'object', required: ['id', 'name', 'location', 'lines'], properties: stopProperties },
    NearbyStop: {
      type: 'object',
      required: ['id', 'name', 'location', 'lines', 'distanceMeters'],
      properties: { ...stopProperties, distanceMeters: { type: 'integer', example: 120 } },
    },
    LineRouteLeg: {
      type: 'object',
      required: ['direction', 'path', 'stops'],
      properties: {
        direction: { type: 'string', enum: [...ROUTE_DIRECTIONS], description: 'outbound = ida, inbound = vuelta' },
        path: { ...arrayOf('Coordinates'), description: 'Puntos del recorrido, para dibujarlo en el mapa' },
        stops: { ...arrayOf('RouteStop'), description: 'En el orden en que las recorre el colectivo' },
      },
    },
    LineRoute: {
      type: 'object',
      required: ['line', 'legs'],
      properties: { line: definitionRef('Line'), legs: arrayOf('LineRouteLeg') },
    },
    StopReportInput: toSwaggerSchema(stopReportInputSchema),
    PossibleDetour: { type: 'object', required: ['line', 'until'], properties: possibleDetourProperties },
    AdminPossibleDetour: {
      type: 'object',
      required: ['stop', 'line', 'until'],
      properties: {
        stop: {
          type: 'object',
          required: ['id', 'name'],
          properties: { id: routeStopProperties.id, name: routeStopProperties.name },
        },
        ...possibleDetourProperties,
      },
    },
  },
};
