import type { z } from 'zod'

// La API municipal no les responde a los servidores en la nube, pero sí al navegador: arribos,
// planificador y buscador de direcciones se piden directo a la Municipalidad (municipalArrivals y
// municipalPlanner), y todos pasan por acá.

const MUNICIPAL_TIMEOUT_MS = 8_000

/** Pide a la Municipalidad y valida la respuesta. Falla si no responde, tarda o cambió el formato. */
export async function fetchMunicipal<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(MUNICIPAL_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`La Municipalidad respondió ${response.status}`)
  return schema.parse(await response.json())
}
