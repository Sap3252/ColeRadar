import { createPlaceSchema, paginationQuerySchema, updatePlaceSchema } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import { deletePlaceQuerySchema, listPlacesQuerySchema } from './place.schema.js';
import * as placeService from './place.service.js';

type PlaceIdParams = { id: string };

export const listPlaces: RequestHandler = async (req, res) => {
  const query = listPlacesQuerySchema.parse(req.query);
  res.json(await placeService.listPlaces(query));
};

export const listDeactivatedPlaces: RequestHandler = async (req, res) => {
  const query = paginationQuerySchema.parse(req.query);
  res.json(await placeService.listDeactivatedPlaces(query));
};

export const getPlace: RequestHandler<PlaceIdParams> = async (req, res) => {
  res.json(await placeService.getPlace(req.params.id));
};

export const createPlace: RequestHandler = async (req, res) => {
  const input = createPlaceSchema.parse(req.body);
  res.status(201).json(await placeService.createPlace(input));
};

export const updatePlace: RequestHandler<PlaceIdParams> = async (req, res) => {
  const changes = updatePlaceSchema.parse(req.body);
  res.json(await placeService.updatePlace(req.params.id, changes));
};

export const restorePlace: RequestHandler<PlaceIdParams> = async (req, res) => {
  res.json(await placeService.restorePlace(req.params.id));
};

export const deletePlace: RequestHandler<PlaceIdParams> = async (req, res) => {
  const { hard } = deletePlaceQuerySchema.parse(req.query);
  if (hard) await placeService.deletePlace(req.params.id);
  else await placeService.deactivatePlace(req.params.id);
  res.status(204).end();
};
