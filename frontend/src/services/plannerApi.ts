import type { GeocodedLocation, TripOption, TripQuery } from '@coleradar/shared'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { api } from './api'
import { fetchTripOptions, searchLocations } from './municipalPlanner'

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
          return { data: await fetchTripOptions(trip) }
        } catch {
          return { error: unavailableError(TRIP_UNAVAILABLE_MESSAGE) }
        }
      },
      keepUnusedDataFor: TRIP_CACHE_SECONDS,
    }),
  }),
})

export const { useGeocodeQuery, usePlanTripQuery } = plannerApi
