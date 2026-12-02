import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { listSessions, revokeSession } from './session.controller.js';

// Sesiones abiertas del panel de usuarios: solo para admin.
export const sessionsRouter = Router();

sessionsRouter.use(requireAuth, requireAdmin);
sessionsRouter.get('/', listSessions);
sessionsRouter.delete('/:id', revokeSession);
