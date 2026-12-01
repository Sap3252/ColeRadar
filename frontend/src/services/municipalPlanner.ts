import {
  getMunicipalLatLngUrl,
  getMunicipalLocationsUrl,
  getMunicipalTripUrl,
  rawLatLngSchema,
  rawLocationsSchema,
  rawTripPlanSchema,
  toGaussKrugerLocations,
  toGeocodedLocation,
  toTripOptions,
  MAX_GEOCODE_RESULTS,
  type GeocodedLocation,
  type TripOption,
  type TripQuery,
} from '@coleradar/shared'
import type { z } from 'zod'

// La API municipal no les responde a los servidores en la nube, pero sí al navegador: el planificador
// y el buscador de direcciones se piden directo a la Municipalidad, como los arribos (ver transitApi).
// Los usan la pantalla Cómo llego (plannerApi) y las herramientas del asistente (assistant/runBrowserTool).

const MUNICIPAL_TIMEOUT_MS = 8_000

/** Pide a la Municipalidad y valida la respuesta. Falla si no responde, tarda o cambió el formato. */
async function fetchMunicipal<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(MUNICIPAL_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`La Municipalidad respondió ${response.status}`)
  return schema.parse(await response.json())
}

/** Busca el texto y convierte las coordenadas de los primeros resultados. */
export async function searchLocations(text: string): Promise<GeocodedLocation[]> {
  const raw = await fetchMunicipal(getMunicipalLocationsUrl(text), rawLocationsSchema)
  const found = toGaussKrugerLocations(raw).slice(0, MAX_GEOCODE_RESULTS)
  // Si falla la conversión de un resultado, se descarta ese y se muestran los demás.
  const converted = await Promise.allSettled(
    found.map(async ({ name, x, y }) =>
      toGeocodedLocation(name, await fetchMunicipal(getMunicipalLatLngUrl(x, y), rawLatLngSchema)),
    ),
  )
  return converted.flatMap((result) => (result.status === 'fulfilled' && result.value ? [result.value] : []))
}

/** Formas de hacer el viaje según el planificador oficial, de la más rápida a la más lenta. */
export async function fetchTripOptions(trip: TripQuery): Promise<TripOption[]> {
  return toTripOptions(await fetchMunicipal(getMunicipalTripUrl(trip), rawTripPlanSchema))
}
