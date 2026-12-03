import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './config/auth.js';
import { env } from './config/env.js';
import { docsRouter } from './docs/docs.routes.js';
import { notFound } from './middlewares/notFound.js';
import { requireTrustedOrigin } from './middlewares/requireTrustedOrigin.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { chatRouter } from './modules/assistant/chat.routes.js';
import { noticesRouter } from './modules/notices/notice.routes.js';
import { noticeSuggestionsRouter } from './modules/noticeSuggestions/noticeSuggestion.routes.js';
import { placesRouter } from './modules/places/place.routes.js';
import { sessionsRouter } from './modules/sessions/session.routes.js';
import { transitRouter } from './modules/transit/transit.routes.js';
import { uploadsRouter } from './modules/uploads/upload.routes.js';
import { usersRouter } from './modules/users/user.routes.js';

export const app = express();

app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Va antes de express.json(): Better Auth lee el cuerpo del pedido por su cuenta.
app.all('/api/auth/*splat', toNodeHandler(auth));

// Antes de leer el cuerpo: un pedido que cambia algo y viene de otra página se rechaza enseguida.
app.use('/api', requireTrustedOrigin);
// Antes de express.json(): el chat lee su cuerpo con un límite más grande (ver chat.routes).
app.use('/api/chat', chatRouter);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'conectada' : 'desconectada',
  });
});

app.use('/api/notices', noticesRouter);
app.use('/api/notice-suggestions', noticeSuggestionsRouter);
app.use('/api/places', placesRouter);
app.use('/api/transit', transitRouter);
app.use('/api/admin/users', usersRouter);
app.use('/api/admin/sessions', sessionsRouter);
app.use('/api/uploads', uploadsRouter);
app.use('/api', docsRouter);

app.use(notFound);
app.use(errorHandler);
