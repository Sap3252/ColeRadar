import { IMAGE_FIELD_NAME, MAX_IMAGE_BYTES, MAX_IMAGE_MEGABYTES } from '@coleradar/shared';
import type { RequestHandler } from 'express';
import multer, { MulterError } from 'multer';
import { HttpError } from '../../utils/HttpError.js';

// La imagen llega como multipart/form-data, que express.json() no lee: multer la deja en req.file. Se
// guarda en memoria y no en disco (que en Render se borra): es chica, por MAX_IMAGE_BYTES, y va directo a R2.

const parseImageField = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
}).single(IMAGE_FIELD_NAME);

/** Los errores de multer vienen en inglés: se traducen a los mensajes y códigos de la API. */
function toHttpError(error: MulterError): HttpError {
  if (error.code === 'LIMIT_FILE_SIZE') {
    return new HttpError(413, `La imagen no puede pesar más de ${MAX_IMAGE_MEGABYTES} MB`);
  }
  if (error.code === 'LIMIT_UNEXPECTED_FILE' || error.code === 'LIMIT_FILE_COUNT') {
    return new HttpError(400, `Mandá una sola imagen, en el campo "${IMAGE_FIELD_NAME}"`);
  }
  return new HttpError(400, 'No se pudo leer el archivo enviado');
}

/** Lee la imagen del pedido y la deja en req.file. */
export const readImageFile: RequestHandler = (req, res, next) => {
  parseImageField(req, res, (error: unknown) => {
    next(error instanceof MulterError ? toHttpError(error) : error);
  });
};
