import { Router } from 'express';
import { geocode, planTrip } from './planner.controller.js';
import { getLineRoute, getStop, listLines } from './transit.controller.js';

// Datos de transporte para el navegador. Líneas, recorridos y paradas salen de la copia en Mongo;
// los arribos no pasan por acá: el navegador los pide directo a la Municipalidad.
export const transitRouter = Router();

transitRouter.get('/lines', listLines);
transitRouter.get('/lines/:id', getLineRoute);
transitRouter.get('/stops/:id', getStop);
transitRouter.get('/geocode', geocode);
transitRouter.get('/route', planTrip);
