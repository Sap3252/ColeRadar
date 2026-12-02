import { getMunicipalArrivalsUrl, rawArrivalsSchema, toArrivals, type Arrival } from '@coleradar/shared'
import { fetchMunicipal } from './municipalFetch'

// Los arribos los usan la pantalla de la parada (transitApi) y el asistente (assistant/runBrowserTool).

/** Próximos arribos de la parada, del más cercano al más lejano. Falla si no responde, tarda o cambió el formato. */
export async function fetchStopArrivals(stopId: string): Promise<Arrival[]> {
  return toArrivals(await fetchMunicipal(getMunicipalArrivalsUrl(stopId), rawArrivalsSchema), Date.now())
}
