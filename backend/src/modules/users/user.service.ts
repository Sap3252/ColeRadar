import {
  ADMIN_ROLE,
  DEFAULT_ROLE,
  type AdminUser,
  type PaginatedResponse,
  type PaginationQuery,
  type Role,
} from '@coleradar/shared';
import { APIError } from 'better-auth/api';
import { isValidObjectId } from 'mongoose';
import { auth } from '../../config/auth.js';
import { HttpError } from '../../utils/HttpError.js';

// Usuarios y roles los guarda Better Auth: se leen y cambian con su plugin admin, que vuelve a
// comprobar que quien lo pide sea admin. Por eso cada función recibe los headers del pedido.

const NOT_FOUND_MESSAGE = 'Usuario no encontrado';
const OWN_ROLE_MESSAGE = 'No podés cambiar tu propio rol: si te lo quitás, nadie más podría devolvértelo';

// Los más nuevos primero: así aparece arriba quien se acaba de registrar.
const LIST_ORDER = { sortBy: 'createdAt', sortDirection: 'desc' } as const;

type AuthUser = Awaited<ReturnType<typeof auth.api.listUsers>>['users'][number];

/** Better Auth guarda el rol como texto libre; cualquier valor que no sea admin cuenta como user. */
const toRole = (role: string | null | undefined): Role => (role === ADMIN_ROLE ? ADMIN_ROLE : DEFAULT_ROLE);

/** Convierte el usuario de Better Auth en el formato de la API acordado en shared. */
function toAdminUser(user: AuthUser): AdminUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: toRole(user.role),
    createdAt: user.createdAt.toISOString(),
  };
}

export async function listUsers({ page, limit }: PaginationQuery, headers: Headers): Promise<PaginatedResponse<AdminUser>> {
  const { users, total } = await auth.api.listUsers({
    query: { limit, offset: (page - 1) * limit, ...LIST_ORDER },
    headers,
  });

  return { data: users.map(toAdminUser), page, limit, total, totalPages: Math.ceil(total / limit) };
}

interface RoleChange {
  userId: string;
  role: Role;
  /** Admin que pide el cambio. */
  requesterId: string;
}

export async function updateUserRole({ userId, role, requesterId }: RoleChange, headers: Headers): Promise<AdminUser> {
  if (userId === requesterId) throw new HttpError(400, OWN_ROLE_MESSAGE);
  if (!isValidObjectId(userId)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  try {
    const { user } = await auth.api.setRole({ body: { userId, role }, headers });
    return toAdminUser(user);
  } catch (error) {
    if (error instanceof APIError && error.statusCode === 404) throw new HttpError(404, NOT_FOUND_MESSAGE);
    throw error;
  }
}
