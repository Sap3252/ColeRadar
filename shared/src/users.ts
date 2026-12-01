import { z } from 'zod'

export const ROLES = ['user', 'admin'] as const
export type Role = (typeof ROLES)[number]

export const DEFAULT_ROLE: Role = 'user'
export const ADMIN_ROLE: Role = 'admin'

export const updateUserRoleSchema = z.object({
  role: z.enum(ROLES, { error: 'El rol debe ser user o admin' }),
})

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>

/** Usuario tal como lo ve el panel de administración. Las fechas viajan como texto ISO 8601. */
export interface AdminUser {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}
