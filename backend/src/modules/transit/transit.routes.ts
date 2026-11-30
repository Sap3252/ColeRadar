import { Router } from 'express';
import { getLineRoute, getStop, getStopArrivals, listLines } from './transit.controller.js';

// Proxy público de la API municipal: el navegador nunca la llama directo.
export const transitRouter = Router();

transitRouter.get('/lines', listLines);
transitRouter.get('/lines/:id', getLineRoute);
transitRouter.get('/stops/:id', getStop);
transitRouter.get('/stops/:id/arrivals', getStopArrivals);
