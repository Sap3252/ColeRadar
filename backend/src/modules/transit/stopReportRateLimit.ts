import { rateLimit } from 'express-rate-limit';
import { getSession } from '../../middlewares/requireAuth.js';
import { HttpError } from '../../utils/HttpError.js';

// RNF-14: límite de votos de "¿Pasó el colectivo?". Ya hay un voto por usuario, parada y línea cada 15
// minutos; esto frena además a quien vote en muchas paradas o líneas seguidas para marcar desvíos falsos.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_VOTES_PER_WINDOW = 20;

const LIMIT_REACHED_MESSAGE = 'Votaste muchas veces seguidas. Esperá un rato y probá de nuevo.';

/**
 * Por usuario y no por IP: votar es solo para logueados, así que va después de requireAuth.
 * Igual que el del chat, los contadores viven en la memoria del servidor y se reinician con cada deploy.
 */
export const stopReportRateLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit: MAX_VOTES_PER_WINDOW,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => getSession(req).user.id,
  handler: (_req, _res, next) => next(new HttpError(429, LIMIT_REACHED_MESSAGE)),
});
