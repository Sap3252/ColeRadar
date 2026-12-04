import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import {
  createPlace,
  deletePlace,
  getPlace,
  listDeactivatedPlaces,
  listPlaces,
  restorePlace,
  updatePlace,
} from './place.controller.js';

// Lectura pública; escritura y lugares dados de baja solo para admin.
export const placesRouter = Router();

placesRouter.get('/', listPlaces);
// Antes de /:id, para que "deactivated" no se tome como un id.
placesRouter.get('/deactivated', requireAuth, requireAdmin, listDeactivatedPlaces);
placesRouter.get('/:id', getPlace);
placesRouter.post('/', requireAuth, requireAdmin, createPlace);
placesRouter.patch('/:id', requireAuth, requireAdmin, updatePlace);
placesRouter.patch('/:id/restore', requireAuth, requireAdmin, restorePlace);
placesRouter.delete('/:id', requireAuth, requireAdmin, deletePlace);
