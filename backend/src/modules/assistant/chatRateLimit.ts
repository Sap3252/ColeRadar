import { rateLimit } from 'express-rate-limit';
import { getSession } from '../../middlewares/requireAuth.js';
import { HttpError } from '../../utils/HttpError.js';

// Cada pedido al asistente cuesta créditos de Anthropic (RNF-14). Una pregunta usa en general de uno a
// tres pedidos (uno más por cada vuelta con herramientas del navegador): esto da unas 40 preguntas por hora.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 120;

const LIMIT_REACHED_MESSAGE = 'Le hiciste muchas consultas al asistente. Esperá un rato y probá de nuevo.';

/**
 * Por usuario y no por IP: el chat es solo para logueados, así que va después de requireAuth.
 * Los contadores viven en la memoria del servidor (el MemoryStore por defecto): se reinician con cada
 * deploy o reinicio de Render. Con una sola instancia alcanza; con varias, cada una contaría por su lado.
 */
export const chatRateLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit: MAX_REQUESTS_PER_WINDOW,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  keyGenerator: (req) => getSession(req).user.id,
  handler: (_req, _res, next) => next(new HttpError(429, LIMIT_REACHED_MESSAGE)),
});
