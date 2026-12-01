import { ADMIN_ROLE, DEFAULT_ROLE, type Role } from '@coleradar/shared'

export const ROLE_LABELS: Record<Role, string> = {
  user: 'Usuario',
  admin: 'Admin',
}

/** Con dos roles, cambiar el rol es pasar al otro. */
export const getOtherRole = (role: Role): Role => (role === ADMIN_ROLE ? DEFAULT_ROLE : ADMIN_ROLE)

const joinedAtFormatter = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' })

export const formatJoinedAt = (isoDate: string) => joinedAtFormatter.format(new Date(isoDate))
