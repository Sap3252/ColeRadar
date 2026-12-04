import type {
  CreateNoticeInput,
  Notice,
  NoticeLocation,
  PaginatedResponse,
  PaginationQuery,
  UpdateNoticeInput,
} from '@coleradar/shared'
import { api } from './api'

export interface ListNoticesParams {
  page?: number
  limit?: number
  /** Solo los avisos que afectan a esta línea, por ejemplo "101 NEGRO". */
  line?: string
  /** Solo los vigentes: ya empezaron y todavía no terminaron. */
  current?: boolean
}

/** Cambios de un aviso. endsAt en null le quita la fecha de fin, y location en null, la ubicación. */
export type NoticeChanges = Omit<UpdateNoticeInput, 'endsAt' | 'location'> & {
  endsAt?: Date | null
  location?: NoticeLocation | null
}

interface UpdateNoticeArgs {
  id: string
  changes: NoticeChanges
}

interface DeleteNoticeArgs {
  id: string
  /** true borra el aviso (baja física); false lo oculta (baja lógica). */
  hard: boolean
}

// Cualquier alta, edición o baja vuelve a pedir los listados abiertos (el panel y el banner).
const LIST_TAG = { type: 'Notice', id: 'LIST' } as const
// Los dados de baja cambian solo con una baja, un borrado o una recuperación.
const DEACTIVATED_LIST_TAG = { type: 'Notice', id: 'DEACTIVATED_LIST' } as const

export const noticesApi = api.injectEndpoints({
  endpoints: (build) => ({
    listNotices: build.query<PaginatedResponse<Notice>, ListNoticesParams>({
      query: (params) => ({ url: '/notices', params }),
      providesTags: (result) => [
        LIST_TAG,
        ...(result?.data.map(({ id }) => ({ type: 'Notice' as const, id })) ?? []),
      ],
    }),
    listDeactivatedNotices: build.query<PaginatedResponse<Notice>, Partial<PaginationQuery>>({
      query: (params) => ({ url: '/notices/deactivated', params }),
      providesTags: [DEACTIVATED_LIST_TAG],
    }),
    getNotice: build.query<Notice, string>({
      query: (id) => `/notices/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Notice', id }],
    }),
    createNotice: build.mutation<Notice, CreateNoticeInput>({
      query: (body) => ({ url: '/notices', method: 'POST', body }),
      invalidatesTags: [LIST_TAG],
    }),
    updateNotice: build.mutation<Notice, UpdateNoticeArgs>({
      query: ({ id, changes }) => ({ url: `/notices/${id}`, method: 'PATCH', body: changes }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, { type: 'Notice', id }],
    }),
    deleteNotice: build.mutation<void, DeleteNoticeArgs>({
      query: ({ id, hard }) => ({ url: `/notices/${id}`, method: 'DELETE', params: { hard } }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, DEACTIVATED_LIST_TAG, { type: 'Notice', id }],
    }),
    restoreNotice: build.mutation<Notice, string>({
      query: (id) => ({ url: `/notices/${id}/restore`, method: 'PATCH' }),
      invalidatesTags: (_result, _error, id) => [LIST_TAG, DEACTIVATED_LIST_TAG, { type: 'Notice', id }],
    }),
  }),
})

export const {
  useListNoticesQuery,
  useListDeactivatedNoticesQuery,
  useRestoreNoticeMutation,
  useGetNoticeQuery,
  useCreateNoticeMutation,
  useUpdateNoticeMutation,
  useDeleteNoticeMutation,
} = noticesApi
