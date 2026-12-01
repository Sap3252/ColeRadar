import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { listUsers, updateUserRole } from './user.controller.js';

// Panel de usuarios: solo para admin.
export const usersRouter = Router();

usersRouter.use(requireAuth, requireAdmin);
usersRouter.get('/', listUsers);
usersRouter.patch('/:id/role', updateUserRole);
