import type { RequestHandler } from 'express';
import { nearbyStopsQuerySchema } from './transit.schema.js';
import * as transitService from './transit.service.js';

type IdParams = { id: string };

export const listLines: RequestHandler = async (_req, res) => {
  res.json(await transitService.listLines());
};

export const getLineRoute: RequestHandler<IdParams> = async (req, res) => {
  res.json(await transitService.getLineRoute(req.params.id));
};

export const getStop: RequestHandler<IdParams> = async (req, res) => {
  res.json(await transitService.getStop(req.params.id));
};

export const listNearbyStops: RequestHandler = async (req, res) => {
  const { lat, lng, radius } = nearbyStopsQuerySchema.parse(req.query);
  res.json(await transitService.findNearbyStops({ lat, lng }, radius));
};
