import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import {
  createPlace,
  deletePlace,
  getPlace,
  listPlaces,
  updatePlace,
} from './place.controller.js';

// Lectura pública; escritura solo para admin.
export const placesRouter = Router();

placesRouter.get('/', listPlaces);
placesRouter.get('/:id', getPlace);
placesRouter.post('/', requireAuth, requireAdmin, createPlace);
placesRouter.patch('/:id', requireAuth, requireAdmin, updatePlace);
placesRouter.delete('/:id', requireAuth, requireAdmin, deletePlace);
