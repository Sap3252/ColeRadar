import type { ErrorResponse } from '@coleradar/shared'
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query'

const GENERIC_ERROR_MESSAGE = 'Algo salió mal. Probá de nuevo en un rato.'
const NETWORK_ERROR_MESSAGE = 'No pudimos conectarnos con el servidor. Revisá tu conexión.'

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === 'object' && error !== null && 'status' in error
}

function isErrorResponse(data: unknown): data is ErrorResponse {
  return typeof data === 'object' && data !== null && 'error' in data && typeof data.error === 'string'
}

/** Código HTTP del error que devolvió la API, o undefined si el pedido ni llegó al servidor. */
export function getApiErrorStatus(error: unknown): number | undefined {
  if (!isFetchBaseQueryError(error)) return undefined
  return typeof error.status === 'number' ? error.status : undefined
}

/** Mensaje para mostrarle al usuario: el que mandó el backend o uno genérico. */
export function getApiErrorMessage(error: unknown): string {
  if (!isFetchBaseQueryError(error)) return GENERIC_ERROR_MESSAGE
  if (isErrorResponse(error.data)) return error.data.error
  if (error.status === 'FETCH_ERROR') return NETWORK_ERROR_MESSAGE
  return GENERIC_ERROR_MESSAGE
}
