import type { AdminUser, PaginatedResponse, PaginationQuery, Role } from '@coleradar/shared'
import { api } from './api'

interface UpdateUserRoleArgs {
  id: string
  role: Role
}

// Un cambio de rol vuelve a pedir los listados abiertos.
const LIST_TAG = { type: 'User', id: 'LIST' } as const

export const usersApi = api.injectEndpoints({
  endpoints: (build) => ({
    listUsers: build.query<PaginatedResponse<AdminUser>, PaginationQuery>({
      query: (params) => ({ url: '/admin/users', params }),
      providesTags: (result) => [
        LIST_TAG,
        ...(result?.data.map(({ id }) => ({ type: 'User' as const, id })) ?? []),
      ],
    }),
    updateUserRole: build.mutation<AdminUser, UpdateUserRoleArgs>({
      query: ({ id, role }) => ({ url: `/admin/users/${id}/role`, method: 'PATCH', body: { role } }),
      invalidatesTags: (_result, _error, { id }) => [LIST_TAG, { type: 'User', id }],
    }),
  }),
})

export const { useListUsersQuery, useUpdateUserRoleMutation } = usersApi
