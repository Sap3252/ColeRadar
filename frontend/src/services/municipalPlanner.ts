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
import { fetchMunicipal } from './municipalFetch'

// El planificador y el buscador de direcciones los usan la pantalla Cómo llego (plannerApi) y las
// herramientas del asistente (assistant/runBrowserTool).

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
