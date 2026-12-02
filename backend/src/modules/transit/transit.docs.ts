import { coordinatesSchema, ROUTE_DIRECTIONS } from '@coleradar/shared';
import {
  arrayOf,
  definitionRef,
  ERROR_RESPONSES,
  idPathParameter,
  jsonResponse,
  toQueryParameters,
  toSwaggerSchema,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';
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
      'directo a la Municipalidad.',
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
  },
};
