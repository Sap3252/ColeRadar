import { IMAGE_FIELD_NAME } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import { HttpError } from '../../utils/HttpError.js';
import * as uploadService from './upload.service.js';

export const uploadImage: RequestHandler = async (req, res) => {
  if (!req.file) throw new HttpError(400, `Falta la imagen en el campo "${IMAGE_FIELD_NAME}"`);
  res.status(201).json(await uploadService.uploadImage(req.file.buffer));
};
