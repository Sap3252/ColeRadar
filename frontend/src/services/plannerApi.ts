import type { Coordinates, GeocodedLocation, TripMode, TripOption } from '@coleradar/shared'
import { api } from './api'

export interface PlanTripArgs {
  from: Coordinates
  to: Coordinates
  mode: TripMode
}

/** La API recibe cada punto como "lat,lng". */
const toCoordinatesParam = ({ lat, lng }: Coordinates) => `${lat},${lng}`

export const plannerApi = api.injectEndpoints({
  endpoints: (build) => ({
    geocode: build.query<GeocodedLocation[], string>({
      query: (text) => ({ url: '/transit/geocode', params: { q: text } }),
    }),
    planTrip: build.query<TripOption[], PlanTripArgs>({
      query: ({ from, to, mode }) => ({
        url: '/transit/route',
        params: { from: toCoordinatesParam(from), to: toCoordinatesParam(to), mode },
      }),
    }),
  }),
})

export const { useGeocodeQuery, usePlanTripQuery } = plannerApi
