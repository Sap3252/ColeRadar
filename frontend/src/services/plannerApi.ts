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
  type GeocodedLocation,
  type TripOption,
  type TripQuery,
} from '@coleradar/shared'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import type { z } from 'zod'
import { api } from './api'

// La API municipal no les responde a los servidores en la nube, pero sí al navegador: el planificador
// y el buscador de direcciones se piden directo a la Municipalidad, como los arribos (ver transitApi).

const MUNICIPAL_TIMEOUT_MS = 8_000
// Cada resultado necesita otra consulta para convertir sus coordenadas: se limitan.
const MAX_GEOCODE_RESULTS = 5
// Las direcciones no cambian; los viajes dependen de los horarios.
const GEOCODE_CACHE_SECONDS = 60 * 60
const TRIP_CACHE_SECONDS = 5 * 60

const TRIP_UNAVAILABLE_MESSAGE =
  'No pudimos consultar el planificador de la Municipalidad. Probá de nuevo en unos minutos.'
const GEOCODE_UNAVAILABLE_MESSAGE =
  'El buscador de direcciones de la Municipalidad no responde. Probá de nuevo en un rato.'

/** Mismo formato que los errores de nuestra API, para mostrarlos igual (ver apiErrors). */
const unavailableError = (message: string): FetchBaseQueryError => ({
  status: 'CUSTOM_ERROR',
  error: message,
  data: { error: message },
})

/** Pide a la Municipalidad y valida la respuesta. Falla si no responde, tarda o cambió el formato. */
async function fetchMunicipal<T>(url: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.timeout(MUNICIPAL_TIMEOUT_MS) })
  if (!response.ok) throw new Error(`La Municipalidad respondió ${response.status}`)
  return schema.parse(await response.json())
}

/** Busca el texto y convierte las coordenadas de los primeros resultados. */
async function searchLocations(text: string): Promise<GeocodedLocation[]> {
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

export const plannerApi = api.injectEndpoints({
  endpoints: (build) => ({
    geocode: build.query<GeocodedLocation[], string>({
      async queryFn(text) {
        try {
          return { data: await searchLocations(text) }
        } catch {
          // Sin respuesta, tiempo agotado o un formato que cambió: para el usuario es lo mismo.
          return { error: unavailableError(GEOCODE_UNAVAILABLE_MESSAGE) }
        }
      },
      keepUnusedDataFor: GEOCODE_CACHE_SECONDS,
    }),
    planTrip: build.query<TripOption[], TripQuery>({
      async queryFn(trip) {
        try {
          return { data: toTripOptions(await fetchMunicipal(getMunicipalTripUrl(trip), rawTripPlanSchema)) }
        } catch {
          return { error: unavailableError(TRIP_UNAVAILABLE_MESSAGE) }
        }
      },
      keepUnusedDataFor: TRIP_CACHE_SECONDS,
    }),
  }),
})

export const { useGeocodeQuery, usePlanTripQuery } = plannerApi
