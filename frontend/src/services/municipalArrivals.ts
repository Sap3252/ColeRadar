import { getMunicipalArrivalsUrl, rawArrivalsSchema, toArrivals, type Arrival } from '@coleradar/shared'

// La API municipal no les responde a los servidores en la nube, pero sí al navegador: los arribos se
// piden directo a la Municipalidad. Los usan la pantalla de la parada (transitApi) y el asistente
// (assistant/runBrowserTool).

const ARRIVALS_TIMEOUT_MS = 8_000

/** Próximos arribos de la parada, del más cercano al más lejano. Falla si no responde, tarda o cambió el formato. */
export async function fetchStopArrivals(stopId: string): Promise<Arrival[]> {
  const response = await fetch(getMunicipalArrivalsUrl(stopId), { signal: AbortSignal.timeout(ARRIVALS_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`La Municipalidad respondió ${response.status}`)
  return toArrivals(rawArrivalsSchema.parse(await response.json()), Date.now())
}
