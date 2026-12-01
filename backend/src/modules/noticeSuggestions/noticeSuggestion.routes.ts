import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { getSuggestion, listSuggestions, syncSuggestions, updateSuggestion } from './noticeSuggestion.controller.js';

// Sugerencias de avisos armadas con las notas de desvíos, cortes y refuerzos del Ente de la Movilidad: solo para admin.
export const noticeSuggestionsRouter = Router();

noticeSuggestionsRouter.use(requireAuth, requireAdmin);
noticeSuggestionsRouter.get('/', listSuggestions);
noticeSuggestionsRouter.post('/sync', syncSuggestions);
noticeSuggestionsRouter.get('/:id', getSuggestion);
noticeSuggestionsRouter.patch('/:id', updateSuggestion);
