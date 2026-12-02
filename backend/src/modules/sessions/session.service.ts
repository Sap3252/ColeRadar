import type { AdminSession, AdminSessionsQuery, PaginatedResponse } from '@coleradar/shared';
import { ObjectId } from 'mongodb';
import { isValidObjectId } from 'mongoose';
import { auth } from '../../config/auth.js';
import { database } from '../../config/db.js';
import { HttpError } from '../../utils/HttpError.js';

// Las sesiones las guarda Better Auth en las colecciones session y user. Su plugin admin solo lista
// las sesiones de a un usuario, y el panel necesita verlas todas: por eso se leen directo de la base.
// Para cerrarlas sí se usa el plugin, que vuelve a comprobar que quien lo pide sea admin.

const NOT_FOUND_MESSAGE = 'Sesión no encontrada';
const CURRENT_SESSION_MESSAGE = 'Es tu sesión actual: para cerrarla usá "Salir"';
const DELETED_USER_NAME = 'Usuario eliminado';

interface SessionDocument {
  _id: ObjectId;
  token: string;
  userId: ObjectId;
  createdAt: Date;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

interface UserDocument {
  _id: ObjectId;
  name: string;
  email: string;
}

const sessions = () => database.collection<SessionDocument>('session');
const users = () => database.collection<UserDocument>('user');

// Better Auth no borra las sesiones vencidas enseguida: se filtran para mostrar solo las abiertas.
const openSessionsFilter = (userId: string | undefined) => ({
  expiresAt: { $gt: new Date() },
  ...(userId && { userId: new ObjectId(userId) }),
});

/** Nombre y email de cada usuario, de una sola consulta para toda la página. */
async function findUsersById(ids: ObjectId[]): Promise<Map<string, UserDocument>> {
  const found = await users()
    .find({ _id: { $in: ids } }, { projection: { name: 1, email: 1 } })
    .toArray();
  return new Map(found.map((user) => [user._id.toHexString(), user]));
}

function toAdminSession(session: SessionDocument, user: UserDocument | undefined, currentSessionId: string): AdminSession {
  const id = session._id.toHexString();
  const userId = session.userId.toHexString();
  return {
    id,
    user: { id: userId, name: user?.name ?? DELETED_USER_NAME, email: user?.email ?? '' },
    createdAt: session.createdAt.toISOString(),
    expiresAt: session.expiresAt.toISOString(),
    ipAddress: session.ipAddress || null,
    userAgent: session.userAgent || null,
    isCurrent: id === currentSessionId,
  };
}

/** Las sesiones abiertas, las más nuevas primero. currentSessionId es la del admin que pregunta. */
export async function listSessions(
  { page, limit, userId }: AdminSessionsQuery,
  currentSessionId: string,
): Promise<PaginatedResponse<AdminSession>> {
  const filter = openSessionsFilter(userId);
  const [pageSessions, total] = await Promise.all([
    sessions()
      .find(filter, { projection: { token: 0 } })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray(),
    sessions().countDocuments(filter),
  ]);
  const usersById = await findUsersById(pageSessions.map((session) => session.userId));

  return {
    data: pageSessions.map((session) =>
      toAdminSession(session, usersById.get(session.userId.toHexString()), currentSessionId),
    ),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

interface SessionRevocation {
  sessionId: string;
  /** Sesión del admin que pide cerrarla. */
  currentSessionId: string;
}

/** Cierra una sesión: la próxima vez que ese navegador pida algo, ya no va a estar logueado. */
export async function revokeSession({ sessionId, currentSessionId }: SessionRevocation, headers: Headers) {
  if (sessionId === currentSessionId) throw new HttpError(400, CURRENT_SESSION_MESSAGE);
  if (!isValidObjectId(sessionId)) throw new HttpError(404, NOT_FOUND_MESSAGE);

  // El plugin cierra la sesión por su token, que nunca sale del backend: el panel solo conoce el id.
  const session = await sessions().findOne({ _id: new ObjectId(sessionId) }, { projection: { token: 1 } });
  if (!session) throw new HttpError(404, NOT_FOUND_MESSAGE);

  await auth.api.revokeUserSession({ body: { sessionToken: session.token }, headers });
}
