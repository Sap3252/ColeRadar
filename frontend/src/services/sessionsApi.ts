import type { AdminSession, AdminSessionsQuery, PaginatedResponse } from '@coleradar/shared'
import { api } from './api'

// Cerrar una sesión vuelve a pedir los listados abiertos.
const LIST_TAG = { type: 'Session', id: 'LIST' } as const

export const sessionsApi = api.injectEndpoints({
  endpoints: (build) => ({
    listSessions: build.query<PaginatedResponse<AdminSession>, AdminSessionsQuery>({
      query: (params) => ({ url: '/admin/sessions', params }),
      providesTags: [LIST_TAG],
    }),
    revokeSession: build.mutation<void, string>({
      query: (id) => ({ url: `/admin/sessions/${id}`, method: 'DELETE' }),
      invalidatesTags: [LIST_TAG],
    }),
  }),
})

export const { useListSessionsQuery, useRevokeSessionMutation } = sessionsApi
