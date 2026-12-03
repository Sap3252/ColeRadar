import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { listAllPossibleDetours, listPossibleDetours, reportStopPassage } from './stopReport.controller.js';
import { stopReportRateLimit } from './stopReportRateLimit.js';
import { getLineRoute, getStop, listLines, listNearbyStops } from './transit.controller.js';

// Datos de transporte para el navegador. Líneas, recorridos y paradas salen de la copia en Mongo;
// los arribos y el planificador no pasan por acá: el navegador los pide directo a la Municipalidad.
export const transitRouter = Router();

transitRouter.get('/lines', listLines);
transitRouter.get('/lines/:id', getLineRoute);
// Va antes de /stops/:id: si no, Express tomaría "near" como el id de una parada.
transitRouter.get('/stops/near', listNearbyStops);
transitRouter.get('/stops/:id', getStop);

// RF-20, "¿Pasó el colectivo?": leer las marcas es público; votar, solo para logueados y con límite.
transitRouter.get('/stops/:id/reports', listPossibleDetours);
transitRouter.post('/stops/:id/reports', requireAuth, stopReportRateLimit, reportStopPassage);
// Para el panel de avisos: el admin ve todas las marcas activas y decide si publica un aviso.
transitRouter.get('/possible-detours', requireAuth, requireAdmin, listAllPossibleDetours);
