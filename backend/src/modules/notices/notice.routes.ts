import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import {
  createNotice,
  deleteNotice,
  getNotice,
  listNotices,
  updateNotice,
} from './notice.controller.js';

// Lectura pública; escritura solo para admin.
export const noticesRouter = Router();

noticesRouter.get('/', listNotices);
noticesRouter.get('/:id', getNotice);
noticesRouter.post('/', requireAuth, requireAdmin, createNotice);
noticesRouter.patch('/:id', requireAuth, requireAdmin, updateNotice);
noticesRouter.delete('/:id', requireAuth, requireAdmin, deleteNotice);
