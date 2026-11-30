import type { RequestHandler } from 'express';
import { ADMIN_ROLE } from '@coleradar/shared';
import { HttpError } from '../utils/HttpError.js';
import { getSession } from './requireAuth.js';

/** Se usa siempre después de requireAuth: router.post('/', requireAuth, requireAdmin, ...). */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (getSession(req).user.role !== ADMIN_ROLE) {
    throw new HttpError(403, 'Necesitás permisos de administrador');
  }

  next();
};
