import { geocodeQuerySchema, tripQuerySchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import * as plannerService from './planner.service.js';

export const geocode: RequestHandler = async (req, res) => {
  const { q } = geocodeQuerySchema.parse(req.query);
  res.json(await plannerService.geocodeAddress(q));
};

export const planTrip: RequestHandler = async (req, res) => {
  const query = tripQuerySchema.parse(req.query);
  res.json(await plannerService.planTrip(query));
};
