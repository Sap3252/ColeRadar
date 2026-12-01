import { z } from 'zod'
import { coordinatesSchema } from './location.js'
import { DEFAULT_TRIP_MODE, MAX_GEOCODE_RESULTS, MIN_GEOCODE_LENGTH, TRIP_MODES } from './planner.js'

// Herramientas del asistente que ejecuta el navegador y no el servidor: consultan a la Municipalidad,
// que no les responde a los servidores en la nube. El backend se las ofrece a Claude con estas
// definiciones y, cuando Claude pide una, el navegador la ejecuta y le devuelve el resultado.
// Para pasar el esquema a JSON Schema: z.toJSONSchema(inputSchema, { io: 'input' }). Con io 'input'
// los campos con valor por defecto, como mode, quedan opcionales para Claude.

export const BROWSER_TOOL_NAMES = ['geocodificar', 'como_llego'] as const
export type BrowserToolName = (typeof BROWSER_TOOL_NAMES)[number]

/** Con más opciones la respuesta crece mucho y Claude casi nunca las necesita. */
export const MAX_TRIP_TOOL_OPTIONS = 3

export const isBrowserToolName = (name: string): name is BrowserToolName =>
  (BROWSER_TOOL_NAMES as readonly string[]).includes(name)

export const geocodeToolInputSchema = z.object({
  text: z
    .string()
    .trim()
    .min(MIN_GEOCODE_LENGTH, `El texto a buscar debe tener al menos ${MIN_GEOCODE_LENGTH} letras`)
    .describe('Dirección ("Córdoba 1500"), esquina ("Pellegrini y Moreno") o lugar conocido de Rosario'),
})

export const tripToolInputSchema = z.object({
  from: coordinatesSchema.describe('Punto de partida'),
  to: coordinatesSchema.describe('Destino'),
  mode: z
    .enum(TRIP_MODES)
    .default(DEFAULT_TRIP_MODE)
    .describe('bus = en colectivo (si no se indica), walk = caminando, bike = en bicicleta'),
})

export type GeocodeToolInput = z.infer<typeof geocodeToolInputSchema>
export type TripToolInput = z.infer<typeof tripToolInputSchema>

interface BrowserToolDefinition {
  /** Lo que lee Claude para decidir cuándo usarla. */
  description: string
  inputSchema: z.ZodType
}

export const BROWSER_TOOLS: Record<BrowserToolName, BrowserToolDefinition> = {
  geocodificar: {
    description:
      'Busca una dirección, esquina o lugar conocido de Rosario en el buscador de la Municipalidad y ' +
      `devuelve hasta ${MAX_GEOCODE_RESULTS} coincidencias con sus coordenadas. Usala para obtener el origen o el destino ` +
      'de como_llego. Si hay varias coincidencias posibles, preguntale al usuario cuál es.',
    inputSchema: geocodeToolInputSchema,
  },
  como_llego: {
    description:
      `Planifica un viaje dentro de Rosario con el planificador de la Municipalidad y devuelve hasta ${MAX_TRIP_TOOL_OPTIONS} ` +
      'opciones con las líneas, los horarios estimados, cuánto se camina y los pasos a seguir. Necesita ' +
      'las coordenadas de origen y destino: conseguilas antes con geocodificar o buscar_lugar.',
    inputSchema: tripToolInputSchema,
  },
}
