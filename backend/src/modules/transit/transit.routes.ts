import { Router } from 'express';
import { getLineRoute, getStop, listLines, listNearbyStops } from './transit.controller.js';

// Datos de transporte para el navegador. Líneas, recorridos y paradas salen de la copia en Mongo;
// los arribos y el planificador no pasan por acá: el navegador los pide directo a la Municipalidad.
export const transitRouter = Router();

transitRouter.get('/lines', listLines);
transitRouter.get('/lines/:id', getLineRoute);
// Va antes de /stops/:id: si no, Express tomaría "near" como el id de una parada.
transitRouter.get('/stops/near', listNearbyStops);
transitRouter.get('/stops/:id', getStop);
