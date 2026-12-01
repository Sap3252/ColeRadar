import { PLACE_CATEGORIES, type Place } from '@coleradar/shared';
import { z } from 'zod';
import { listPlaces } from './place.service.js';

// Herramienta buscar_lugar del asistente: busca en los lugares que cargan los admin, con sus alias
// ("el Monumento", "la Siberia"). La ejecuta el backend porque los lugares están en nuestra base.
// Para ofrecérsela a Claude: z.toJSONSchema(searchPlaceTool.inputSchema, { io: 'input' }).

/** Con más resultados la respuesta crece y Claude casi nunca los necesita: total avisa si hay más. */
const MAX_RESULTS = 5;

const searchPlaceToolInputSchema = z
  .object({
    text: z
      .string()
      .trim()
      .min(1)
      .optional()
      .describe('Una palabra del nombre o de cómo le dice la gente, por ejemplo "Centenario" o "Monumento"'),
    category: z.enum(PLACE_CATEGORIES).optional().describe('Para buscar por tipo de lugar, por ejemplo salud'),
  })
  .refine(({ text, category }) => text !== undefined || category !== undefined, {
    message: 'Indicá un texto a buscar, una categoría o las dos cosas',
  });

/** Lo que se le devuelve a Claude. Si isError es true, content explica qué falló para que corrija el pedido. */
interface ToolResult {
  content: string;
  isError: boolean;
}

/** Solo lo que Claude necesita para responder y para pasarle las coordenadas a como_llego. */
const summarizePlace = ({ id, name, category, address, lat, lng }: Place) => ({
  id,
  name,
  category,
  address,
  lat,
  lng,
});

/** Busca en la base. Los datos inválidos vuelven como resultado; solo tira error si falla la base. */
async function runSearchPlaceTool(rawInput: unknown): Promise<ToolResult> {
  const input = searchPlaceToolInputSchema.safeParse(rawInput);
  if (!input.success) return { content: `Datos inválidos: ${z.prettifyError(input.error)}`, isError: true };

  const { text, category } = input.data;
  const { data, total } = await listPlaces({ search: text, category, page: 1, limit: MAX_RESULTS });
  return { content: JSON.stringify({ total, results: data.map(summarizePlace) }), isError: false };
}

export const searchPlaceTool = {
  name: 'buscar_lugar',
  description:
    'Busca entre los lugares de Rosario cargados en ColeRadar (hospitales, facultades, terminales, museos, ' +
    `estadios, oficinas públicas) por nombre o por categoría. Devuelve hasta ${MAX_RESULTS} con su dirección ` +
    'y coordenadas, que sirven como origen o destino de como_llego; total indica cuántos hay en total. ' +
    'Busca por coincidencia de texto: usá una sola palabra característica y, si no aparece, probá con otra ' +
    'o con geocodificar.',
  inputSchema: searchPlaceToolInputSchema,
  run: runSearchPlaceTool,
};
