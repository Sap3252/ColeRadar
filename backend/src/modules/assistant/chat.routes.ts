import express, { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { chat } from './chat.controller.js';
import { chatRateLimit } from './chatRateLimit.js';

// La conversación entera viaja en cada pedido y no entra en los 100 kB que lee express.json() por
// defecto: por eso esta ruta lee su propio cuerpo y se monta antes del express.json() general.
const CHAT_BODY_LIMIT = '1mb';

// Solo para usuarios logueados. requireAuth va primero porque solo mira la cookie: así un pedido sin
// sesión recibe el 401 sin que el servidor lea hasta 1 MB de cuerpo.
export const chatRouter = Router();

chatRouter.post('/', requireAuth, express.json({ limit: CHAT_BODY_LIMIT }), chatRateLimit, chat);
