import type {
  CreatePlaceInput,
  PaginatedResponse,
  PaginationQuery,
  Place,
  PlaceCategory,
  UpdatePlaceInput,
} from '@coleradar/shared'
import { api } from './api'

export interface ListPlacesParams {
  page?: number
  limit?: number
  category?: PlaceCategory
  featured?: boolean
  search?: string
}

interface UpdatePlaceArgs {
  id: string
  changes: UpdatePlaceInput
}

interface DeletePlaceArgs {
  id: string
  /** true borra el lugar (baja física); false lo oculta (baja lógica). */
  hard: boolean
}

// Cualquier alta, edición o baja vuelve a pedir los listados abiertos.
const LIST_TAG = { type: 'Place', id: 'LIST' } as const
// Los dados de baja cambian solo con una baja, un borrado o una recuperación.
const DEACTIVATED_LIST_TAG = { type: 'Place', id: 'DEACTIVATED_LIST' } as const

export const placesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listPlaces: build.query<PaginatedResponse<Place>, ListPlacesParams>({
      query: (params) => ({ url: '/places', params }),
      providesTags: (result) => [
        LIST_TAG,
        ...(result?.data.map(({ id }) => ({ type: 'Place' as const, id })) ?? []),
      ],
    }),
    listDeactivatedPlaces: build.query<PaginatedResponse<Place>, Partial<PaginationQuery>>({
      query: (params) => ({ url: '/places/deactivated', params }),
      providesTags: [DEACTIVATED_LIST_TAG],
    }),
    getPlace: build.query<Place, string>({
      query: (id) => `/places/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Place', id }],
    }),
    createPlace: build.mutation<Place, CreatePlaceInput>({
      query: (body) => ({ url: '/places', method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    updatePlace: build.mutation<Place, UpdatePlaceArgs>({
      query: ({ id, changes }) => ({ url: `/places/${id}`, method: 'PATCH', body: changes }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, { type: 'Place', id }],
    }),
    deletePlace: build.mutation<void, DeletePlaceArgs>({
      query: ({ id, hard }) => ({ url: `/places/${id}`, method: 'DELETE', params: { hard } }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, DEACTIVATED_LIST_TAG, { type: 'Place', id }],
    }),
    restorePlace: build.mutation<Place, string>({
      query: (id) => ({ url: `/places/${id}/restore`, method: 'PATCH' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, DEACTIVATED_LIST_TAG, { type: 'Place', id }],
    }),
  }),
})

export const {
  useListPlacesQuery,
  useListDeactivatedPlacesQuery,
  useRestorePlaceMutation,
  useGetPlaceQuery,
  useCreatePlaceMutation,
  useUpdatePlaceMutation,
  useDeletePlaceMutation,
} = placesApi
