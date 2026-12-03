import type {
  AdminPossibleDetour,
  Arrival,
  Coordinates,
  Line,
  LineRoute,
  NearbyStop,
  PossibleDetour,
  Stop,
  StopReportInput,
} from '@coleradar/shared'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'
import { api } from './api'
import { fetchStopArrivals } from './municipalArrivals'

const ARRIVALS_UNAVAILABLE_MESSAGE =
  'No pudimos consultar los arribos en la Municipalidad. Probá de nuevo en unos minutos.'

export interface NearbyStopsArgs {
  location: Coordinates
  radiusMeters: number
}

export interface StopPassageVote extends StopReportInput {
  stopId: string
}

/** Etiqueta de la lista del panel de avisos, con las marcas de todas las paradas. */
const ALL_POSSIBLE_DETOURS = 'ALL'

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
    // Los arribos se piden directo a la Municipalidad desde el navegador (ver municipalArrivals).
    getStopArrivals: build.query<Arrival[], string>({
      async queryFn(stopId) {
        try {
          return { data: await fetchStopArrivals(stopId) }
        } catch {
          // Sin respuesta, tiempo agotado o un formato que cambió: para el usuario es lo mismo.
          return { error: arrivalsUnavailableError }
        }
      },
    }),
    // RF-20, "¿Pasó el colectivo?": líneas de la parada marcadas como posible desvío por los votos.
    getPossibleDetours: build.query<PossibleDetour[], string>({
      query: (stopId) => `/transit/stops/${stopId}/reports`,
      providesTags: (_result, _error, stopId) => [{ type: 'PossibleDetour', id: stopId }],
    }),
    reportStopPassage: build.mutation<PossibleDetour[], StopPassageVote>({
      query: ({ stopId, ...vote }) => ({ url: `/transit/stops/${stopId}/reports`, method: 'POST', body: vote }),
      invalidatesTags: (_result, _error, { stopId }) => [
        { type: 'PossibleDetour', id: stopId },
        { type: 'PossibleDetour', id: ALL_POSSIBLE_DETOURS },
      ],
    }),
    listAllPossibleDetours: build.query<AdminPossibleDetour[], void>({
      query: () => '/transit/possible-detours',
      providesTags: [{ type: 'PossibleDetour', id: ALL_POSSIBLE_DETOURS }],
    }),
  }),
})

export const {
  useListLinesQuery,
  useGetLineRouteQuery,
  useGetStopQuery,
  useGetNearbyStopsQuery,
  useGetStopArrivalsQuery,
  useGetPossibleDetoursQuery,
  useReportStopPassageMutation,
  useListAllPossibleDetoursQuery,
} = transitApi
