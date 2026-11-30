import type { Request, RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth, type AuthSession } from '../config/auth.js';
import { HttpError } from '../utils/HttpError.js';

const UNAUTHENTICATED_MESSAGE = 'Tenés que iniciar sesión';

export const requireAuth: RequestHandler = async (req, _res, next) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new HttpError(401, UNAUTHENTICATED_MESSAGE);

  req.auth = session;
  next();
};

/** Sesión que dejó requireAuth; se usa en lo que corre después de ese middleware. */
export function getSession(req: Request): AuthSession {
  if (!req.auth) throw new HttpError(401, UNAUTHENTICATED_MESSAGE);
  return req.auth;
}
