import type { ErrorRequestHandler } from 'express';
import type { ZodError } from 'zod';
import { ZodError as ZodErrorClass } from 'zod';
import type { ErrorResponse, ValidationErrorDetail } from '@coleradar/shared';
import { HttpError } from '../utils/HttpError.js';
import { env } from '../config/env.js';

function toValidationDetails(error: ZodError): ValidationErrorDetail[] {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

/** express.json() marca así el cuerpo que no se puede leer como JSON. */
function isInvalidJsonError(err: unknown): boolean {
  return err instanceof SyntaxError && 'type' in err && err.type === 'entity.parse.failed';
}

/** express.json() marca así el cuerpo que supera su límite de tamaño. */
function isTooLargeError(err: unknown): boolean {
  return err instanceof Error && 'type' in err && err.type === 'entity.too.large';
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ZodErrorClass) {
    const body: ErrorResponse = { error: 'Datos inválidos', details: toValidationDetails(err) };
    res.status(400).json(body);
    return;
  }
  if (isInvalidJsonError(err)) {
    const body: ErrorResponse = { error: 'El cuerpo del pedido no es un JSON válido' };
    res.status(400).json(body);
    return;
  }
  if (isTooLargeError(err)) {
    const body: ErrorResponse = { error: 'El pedido es demasiado grande' };
    res.status(413).json(body);
    return;
  }
  if (err instanceof HttpError) {
    const body: ErrorResponse = { error: err.message };
    res.status(err.status).json(body);
    return;
  }
  console.error(err);
  const body: ErrorResponse = {
    error: env.NODE_ENV === 'production' ? 'Error interno del servidor' : String(err),
  };
  res.status(500).json(body);
};