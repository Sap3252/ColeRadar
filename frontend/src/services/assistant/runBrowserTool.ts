import {
  geocodeToolInputSchema,
  stopArrivalsToolInputSchema,
  tripToolInputSchema,
  type BrowserToolName,
} from '@coleradar/shared'
import { z } from 'zod'
import { fetchStopArrivals } from '../municipalArrivals'
import { fetchTripOptions, searchLocations } from '../municipalPlanner'
import { fetchPossibleDetours } from './fetchPossibleDetours'
import { summarizeArrivals, summarizeLocations, summarizeTripOptions } from './toolSummaries'

/**
 * Lo que se le devuelve a Claude. Si isError es true, content explica qué falló para que Claude
 * corrija el pedido o le avise al usuario.
 */
export interface BrowserToolResult {
  content: string
  isError: boolean
}

interface BrowserTool<Input> {
  inputSchema: z.ZodType<Input>
  run: (input: Input) => Promise<unknown>
  unavailableMessage: string
}

function createToolRunner<Input>({ inputSchema, run, unavailableMessage }: BrowserTool<Input>) {
  return async (rawInput: unknown): Promise<BrowserToolResult> => {
    // Los datos los arma Claude: se validan antes de consultar a la Municipalidad.
    const input = inputSchema.safeParse(rawInput)
    if (!input.success) return { content: `Datos inválidos: ${z.prettifyError(input.error)}`, isError: true }

    try {
      return { content: JSON.stringify(await run(input.data)), isError: false }
    } catch {
      // Sin respuesta, tiempo agotado o un formato que cambió: a Claude le alcanza con saber que no anduvo.
      return { content: unavailableMessage, isError: true }
    }
  }
}

const TOOL_RUNNERS: Record<BrowserToolName, (rawInput: unknown) => Promise<BrowserToolResult>> = {
  geocodificar: createToolRunner({
    inputSchema: geocodeToolInputSchema,
    run: async ({ text }) => summarizeLocations(await searchLocations(text)),
    unavailableMessage: 'El buscador de direcciones de la Municipalidad no respondió. Puede que vuelva en unos minutos.',
  }),
  como_llego: createToolRunner({
    inputSchema: tripToolInputSchema,
    run: async (trip) => summarizeTripOptions(await fetchTripOptions(trip)),
    unavailableMessage: 'El planificador de la Municipalidad no respondió. Puede que vuelva en unos minutos.',
  }),
  proximos_arribos: createToolRunner({
    inputSchema: stopArrivalsToolInputSchema,
    run: async ({ stopId, line }) => {
      const [arrivals, possibleDetours] = await Promise.all([fetchStopArrivals(stopId), fetchPossibleDetours(stopId)])
      return summarizeArrivals({ arrivals, possibleDetours }, line)
    },
    unavailableMessage: 'La Municipalidad no respondió con los arribos de esa parada. Puede que vuelva en unos minutos.',
  }),
}

/** Ejecuta en el navegador una herramienta que pidió Claude. Nunca falla: los errores vuelven en el resultado. */
export const runBrowserTool = (name: BrowserToolName, rawInput: unknown) => TOOL_RUNNERS[name](rawInput)
