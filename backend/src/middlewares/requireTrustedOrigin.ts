import type { RequestHandler } from 'express';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

// Protección contra la falsificación de pedidos (CSRF). En producción la cookie de sesión viaja con
// SameSite=None, porque el frontend (Vercel) y el backend (Render) están en dominios distintos: el
// navegador la manda aunque el pedido lo arme otra página. Por eso los pedidos que cambian algo solo se
// aceptan si vienen del frontend o de la documentación (/api/docs, que se sirve desde el backend).
// Las rutas de /api/auth no pasan por acá: Better Auth hace su propio control con trustedOrigins.

/** GET, HEAD y OPTIONS solo leen: no hace falta revisarlos. */
const READ_ONLY_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// new URL(...).origin normaliza la dirección: sin barra final ni ruta, como la manda el navegador.
const TRUSTED_ORIGINS = new Set([new URL(env.FRONTEND_URL).origin, new URL(env.BETTER_AUTH_URL).origin]);

const UNTRUSTED_ORIGIN_MESSAGE = 'El pedido viene de una página que no es ColeRadar';

export const requireTrustedOrigin: RequestHandler = (req, _res, next) => {
  if (READ_ONLY_METHODS.has(req.method)) return next();

  // Los navegadores siempre mandan Origin en un POST, PATCH o DELETE. Sin Origin, el pedido no sale de
  // un navegador (curl, Postman, scripts), que no tiene la cookie de nadie más: se deja pasar.
  const origin = req.get('origin');
  if (origin && !TRUSTED_ORIGINS.has(origin)) throw new HttpError(403, UNTRUSTED_ORIGIN_MESSAGE);
  next();
};
