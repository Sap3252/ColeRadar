import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from './authSchemas'

const HTTP_TOO_MANY_REQUESTS = 429

const ALREADY_REGISTERED_MESSAGE = 'Ya existe una cuenta con ese email'

// Códigos que devuelve Better Auth; los mensajes originales vienen en inglés.
const MESSAGES_BY_CODE: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Email o contraseña incorrectos',
  INVALID_EMAIL: 'El email no es válido',
  USER_ALREADY_EXISTS: ALREADY_REGISTERED_MESSAGE,
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: ALREADY_REGISTERED_MESSAGE,
  PASSWORD_TOO_SHORT: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`,
  PASSWORD_TOO_LONG: `La contraseña no puede superar los ${MAX_PASSWORD_LENGTH} caracteres`,
  // El backend no tiene cargadas las credenciales de Google.
  PROVIDER_NOT_FOUND: 'El ingreso con Google no está disponible en este momento',
}

const GENERIC_MESSAGE = 'No pudimos completar la operación. Probá de nuevo en unos minutos.'

// Códigos con los que Better Auth devuelve al usuario a la página cuando falla el ingreso con Google.
const GOOGLE_MESSAGES_BY_CODE: Record<string, string> = {
  access_denied: 'Cancelaste el ingreso con Google',
  // Better Auth no une sola una cuenta de email y contraseña con la de Google: si lo hiciera, quien
  // registrara primero un email ajeno podría entrar a esa cuenta cuando el dueño use Google.
  account_not_linked: 'Ya hay una cuenta con ese email: ingresá con tu email y contraseña',
}

const GOOGLE_GENERIC_MESSAGE = 'No pudimos ingresar con Google. Probá de nuevo.'

interface AuthError {
  code?: string
  status?: number
}

export function getAuthErrorMessage({ code, status }: AuthError): string {
  if (code && code in MESSAGES_BY_CODE) return MESSAGES_BY_CODE[code]
  if (status === HTTP_TOO_MANY_REQUESTS) return 'Demasiados intentos. Esperá un momento y volvé a probar.'

  return GENERIC_MESSAGE
}

export const getGoogleCallbackErrorMessage = (code: string): string =>
  GOOGLE_MESSAGES_BY_CODE[code] ?? GOOGLE_GENERIC_MESSAGE
