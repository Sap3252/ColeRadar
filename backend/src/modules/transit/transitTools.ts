import { coordinatesSchema, type NearbyStop } from '@coleradar/shared';
import { z } from 'zod';
import { createAssistantTool } from '../../utils/assistantTool.js';
import { searchLines } from './lineSearch.js';
import { findNearbyStops, listLines } from './transit.service.js';

// Herramientas de transporte del asistente que ejecuta el backend: salen de la copia en Mongo de las
// líneas y las paradas. Los arribos, que pide el navegador, están en proximos_arribos (shared).

/** Con más resultados la respuesta crece y Claude casi nunca los necesita: total avisa si hay más. */
const MAX_LINE_RESULTS = 6;
/** "Cerca" para el asistente: unas tres cuadras. */
const DEFAULT_NEARBY_RADIUS_METERS = 300;
const MIN_NEARBY_RADIUS_METERS = 100;
const MAX_NEARBY_RADIUS_METERS = 1_000;

const searchLineToolInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, 'Indicá el número o el nombre de la línea')
    .describe('La línea como la dijo el usuario, por ejemplo "el 101", "la K", "153 rojo" o "146N"'),
});

const nearbyStopsToolInputSchema = coordinatesSchema.extend({
  radiusMeters: z
    .number()
    .int()
    .min(MIN_NEARBY_RADIUS_METERS)
    .max(MAX_NEARBY_RADIUS_METERS)
    .default(DEFAULT_NEARBY_RADIUS_METERS)
    .describe(`Distancia máxima en metros (${DEFAULT_NEARBY_RADIUS_METERS} si no se indica)`),
});

/** Solo lo que Claude necesita: el id para proximos_arribos y las líneas para elegir la parada. */
const summarizeStop = ({ id, name, description, distanceMeters, lines }: NearbyStop) => ({
  id,
  name,
  description,
  distanceMeters,
  lines,
});

export const searchLineTool = createAssistantTool({
  name: 'buscar_linea',
  description:
    'Busca líneas de colectivo de Rosario por número o nombre, como las dice la gente ("el 101", "la K", ' +
    '"153 rojo", "146N", "la de la Costa"), y devuelve su nombre exacto, que es el que piden ' +
    `avisos_vigentes y proximos_arribos. Devuelve hasta ${MAX_LINE_RESULTS}, la más parecida primero; total ` +
    'indica cuántas coinciden. Si el usuario no dijo el color y hay varias (153 NEGRO y 153 ROJO), ' +
    'tenelas en cuenta a todas o preguntale cuál.',
  inputSchema: searchLineToolInputSchema,
  execute: async ({ text }) => {
    const found = searchLines(await listLines(), text);
    return {
      total: found.length,
      results: found.slice(0, MAX_LINE_RESULTS).map(({ id, name, company }) => ({ id, name, company })),
    };
  },
});

export const nearbyStopsTool = createAssistantTool({
  name: 'paradas_cercanas',
  description:
    `Busca las paradas de colectivo a menos de radiusMeters (${DEFAULT_NEARBY_RADIUS_METERS} m si no se indica) ` +
    'de un punto de Rosario, de la más cercana a la más lejana, con las líneas que pasan por cada una. El ' +
    'punto sale de geocodificar, de buscar_lugar o de la ubicación del usuario. name es la esquina y ' +
    'description la ochava; el id es el número de parada que pide proximos_arribos.',
  inputSchema: nearbyStopsToolInputSchema,
  execute: async ({ lat, lng, radiusMeters }) => {
    const stops = await findNearbyStops({ lat, lng }, radiusMeters);
    return { results: stops.map(summarizeStop) };
  },
});
