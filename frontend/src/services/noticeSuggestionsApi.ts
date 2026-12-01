import type {
  NoticeSuggestion,
  SyncNoticeSuggestionsResult,
  UpdateNoticeSuggestionInput,
} from '@coleradar/shared'
import { api } from './api'

interface UpdateSuggestionArgs {
  id: string
  changes: UpdateNoticeSuggestionInput
}

const LIST_TAG = { type: 'NoticeSuggestion', id: 'LIST' } as const

/** Borradores de avisos armados por el LLM con los desvíos del Ente de la Movilidad (solo admin). */
export const noticeSuggestionsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listNoticeSuggestions: build.query<NoticeSuggestion[], void>({
      query: () => '/notice-suggestions',
      providesTags: [LIST_TAG],
    }),
    getNoticeSuggestion: build.query<NoticeSuggestion, string>({
      query: (id) => `/notice-suggestions/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'NoticeSuggestion', id }],
    }),
    syncNoticeSuggestions: build.mutation<SyncNoticeSuggestionsResult, void>({
      query: () => ({ url: '/notice-suggestions/sync', method: 'POST' }),
      invalidatesTags: [LIST_TAG],
    }),
    updateNoticeSuggestion: build.mutation<NoticeSuggestion, UpdateSuggestionArgs>({
      query: ({ id, changes }) => ({ url: `/notice-suggestions/${id}`, method: 'PATCH', body: changes }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, { type: 'NoticeSuggestion', id }],
    }),
  }),
})

export const {
  useListNoticeSuggestionsQuery,
  useGetNoticeSuggestionQuery,
  useSyncNoticeSuggestionsMutation,
  useUpdateNoticeSuggestionMutation,
} = noticeSuggestionsApi
