import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import {
  createNotice,
  deleteNotice,
  getNotice,
  listDeactivatedNotices,
  listNotices,
  restoreNotice,
  updateNotice,
} from './notice.controller.js';

// Lectura pública; escritura y dados de baja, solo para admin.
export const noticesRouter = Router();

noticesRouter.get('/', listNotices);
// Antes de /:id, para que "deactivated" no se tome como un id.
noticesRouter.get('/deactivated', requireAuth, requireAdmin, listDeactivatedNotices);
noticesRouter.get('/:id', getNotice);
noticesRouter.post('/', requireAuth, requireAdmin, createNotice);
noticesRouter.patch('/:id', requireAuth, requireAdmin, updateNotice);
noticesRouter.patch('/:id/restore', requireAuth, requireAdmin, restoreNotice);
noticesRouter.delete('/:id', requireAuth, requireAdmin, deleteNotice);
