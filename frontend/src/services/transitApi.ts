import {
  getMunicipalArrivalsUrl,
  rawArrivalsSchema,
  toArrivals,
  type Arrival,
  type Coordinates,
  type Line,
  type LineRoute,
  type NearbyStop,
  type Stop,
} from '@coleradar/shared'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { api } from './api'

const ARRIVALS_TIMEOUT_MS = 8_000
const ARRIVALS_UNAVAILABLE_MESSAGE =
  'No pudimos consultar los arribos en la Municipalidad. Probá de nuevo en unos minutos.'

export interface NearbyStopsArgs {
  location: Coordinates
  radiusMeters: number
}

/** Mismo formato que los errores de nuestra API, para mostrarlos igual (ver apiErrors). */
const arrivalsUnavailableError: FetchBaseQueryError = {
  status: 'CUSTOM_ERROR',
  error: ARRIVALS_UNAVAILABLE_MESSAGE,
  data: { error: ARRIVALS_UNAVAILABLE_MESSAGE },
}

export const transitApi = api.injectEndpoints({
  endpoints: (build) => ({
    listLines: build.query<Line[], void>({
      query: () => '/transit/lines',
    }),
    getLineRoute: build.query<LineRoute, string>({
      query: (lineId) => `/transit/lines/${lineId}`,
    }),
    getStop: build.query<Stop, string>({
      query: (stopId) => `/transit/stops/${stopId}`,
    }),
    getNearbyStops: build.query<NearbyStop[], NearbyStopsArgs>({
      query: ({ location: { lat, lng }, radiusMeters }) => ({
        url: '/transit/stops/near',
        params: { lat, lng, radius: radiusMeters },
      }),
    }),
    // La API municipal no les responde a los servidores en la nube, pero sí al navegador: los arribos
    // se piden directo a la Municipalidad y se validan con el mismo esquema que usaba el backend.
    getStopArrivals: build.query<Arrival[], string>({
      async queryFn(stopId) {
        try {
          const response = await fetch(getMunicipalArrivalsUrl(stopId), {
            signal: AbortSignal.timeout(ARRIVALS_TIMEOUT_MS),
          })
          if (!response.ok) return { error: arrivalsUnavailableError }
          const raw = rawArrivalsSchema.parse(await response.json())
          return { data: toArrivals(raw, Date.now()) }
        } catch {
          // Sin respuesta, tiempo agotado o un formato que cambió: para el usuario es lo mismo.
          return { error: arrivalsUnavailableError }
        }
      },
    }),
  }),
})

export const {
  useListLinesQuery,
  useGetLineRouteQuery,
  useGetStopQuery,
  useGetNearbyStopsQuery,
  useGetStopArrivalsQuery,
} = transitApi
