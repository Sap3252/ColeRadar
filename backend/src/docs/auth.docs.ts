import { ROLES } from '@coleradar/shared';
import type { OpenAPIV2 } from 'openapi-types';
import { definitionRef, jsonBodyParameter, jsonResponse, SESSION_REQUIRED, type DocsSection } from './swaggerSchemas.js';

// Rutas de Better Auth (/api/auth/*) que usa ColeRadar. No pasan por nuestros controladores: las
// atiende Better Auth, que valida por su cuenta y responde los errores como { message, code }.

const TAG = 'Autenticación';
/** Límites de Better Auth para la contraseña (los mismos que valida el formulario de registro). */
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

const authErrorResponse = (description: string): OpenAPIV2.ResponseObject => ({
  description,
  schema: definitionRef('AuthError'),
});

const SESSION_COOKIE_NOTE =
  'Si sale bien, Better Auth deja la cookie de sesión (better-auth.session_token), que el navegador manda ' +
  'sola en los pedidos siguientes.';

export const authDocs: DocsSection = {
  tag: {
    name: TAG,
    description:
      'Registro, inicio y cierre de sesión con Better Auth. La sesión viaja en una cookie: todo usuario ' +
      'nuevo recibe el rol user y solo un admin puede cambiarlo.',
  },
  paths: {
    '/auth/sign-up/email': {
      post: {
        tags: [TAG],
        summary: 'Registrarse',
        description: `Crea la cuenta con rol user e inicia sesión. ${SESSION_COOKIE_NOTE}`,
        parameters: [jsonBodyParameter('SignUpInput')],
        responses: {
          200: jsonResponse('La cuenta creada', definitionRef('AuthResult')),
          400: authErrorResponse('Datos inválidos, por ejemplo una contraseña corta (PASSWORD_TOO_SHORT)'),
          422: authErrorResponse('El email ya está registrado'),
        },
      },
    },
    '/auth/sign-in/email': {
      post: {
        tags: [TAG],
        summary: 'Iniciar sesión',
        description: SESSION_COOKIE_NOTE,
        parameters: [jsonBodyParameter('SignInInput')],
        responses: {
          200: jsonResponse('La sesión iniciada', definitionRef('AuthResult')),
          400: authErrorResponse('Faltan datos (VALIDATION_ERROR)'),
          401: authErrorResponse('Email o contraseña incorrectos (INVALID_EMAIL_OR_PASSWORD)'),
        },
      },
    },
    '/auth/sign-in/social': {
      post: {
        tags: [TAG],
        summary: 'Iniciar sesión con Google',
        description:
          'Primer paso de "Continuar con Google" (RF-15). Devuelve la dirección de Google a la que hay que ' +
          'mandar al usuario y deja una cookie temporal (better-auth.state) para reconocer la vuelta. Al ' +
          'terminar, Google vuelve a GET /auth/callback/google. Quien entra por primera vez queda registrado ' +
          'con rol user.',
        parameters: [jsonBodyParameter('SocialSignInInput')],
        responses: {
          200: jsonResponse('Dirección de Google para iniciar sesión', definitionRef('SocialSignInResult')),
          400: authErrorResponse('Falta provider (VALIDATION_ERROR)'),
          403: authErrorResponse('callbackURL o errorCallbackURL no son del frontend (INVALID_CALLBACK_URL)'),
          404: authErrorResponse('El proveedor no existe o faltan las credenciales de Google (PROVIDER_NOT_FOUND)'),
        },
      },
    },
    '/auth/callback/google': {
      get: {
        tags: [TAG],
        summary: 'Vuelta desde Google',
        description:
          'No se llama a mano: es la URI de redireccionamiento cargada en el cliente OAuth de Google ' +
          '(<BETTER_AUTH_URL>/api/auth/callback/google). Better Auth comprueba state con la cookie ' +
          'better-auth.state, cambia code por los datos de la cuenta, crea el usuario si no existía, inicia ' +
          `sesión y redirige. ${SESSION_COOKIE_NOTE}`,
        parameters: [
          { name: 'code', in: 'query', type: 'string', description: 'Código que manda Google si el usuario aceptó' },
          { name: 'state', in: 'query', type: 'string', description: 'El mismo que se generó en /auth/sign-in/social' },
          { name: 'error', in: 'query', type: 'string', description: 'Lo manda Google si el usuario canceló (access_denied)' },
        ],
        responses: {
          302: {
            description:
              'Redirige a callbackURL con la sesión iniciada; si algo falla, a errorCallbackURL con ?error=<código>. ' +
              'Si state no coincide (por ejemplo, se abrió el enlace en otro navegador), a /api/auth/error?error=state_mismatch ' +
              'o state_not_found.',
            headers: { Location: { type: 'string', description: 'A dónde vuelve el navegador' } },
          },
        },
      },
    },
    '/auth/sign-out': {
      post: {
        tags: [TAG],
        summary: 'Cerrar sesión',
        description: 'Borra la sesión y la cookie. Responde igual aunque no hubiera sesión.',
        security: SESSION_REQUIRED,
        responses: {
          200: jsonResponse('Sesión cerrada', {
            type: 'object',
            required: ['success'],
            properties: { success: { type: 'boolean', example: true } },
          }),
        },
      },
    },
    '/auth/get-session': {
      get: {
        tags: [TAG],
        summary: 'Ver la sesión actual',
        description: 'Devuelve null si no hay sesión iniciada.',
        security: SESSION_REQUIRED,
        responses: { 200: jsonResponse('La sesión y el usuario, o null', { ...definitionRef('CurrentSession'), 'x-nullable': true }) },
      },
    },
  },
  definitions: {
    SignUpInput: {
      type: 'object',
      required: ['name', 'email', 'password'],
      properties: {
        name: { type: 'string', example: 'Ana Pérez' },
        email: { type: 'string', format: 'email' },
        password: { type: 'string', format: 'password', minLength: MIN_PASSWORD_LENGTH, maxLength: MAX_PASSWORD_LENGTH },
      },
    },
    SignInInput: {
      type: 'object',
      required: ['email', 'password'],
      properties: {
        email: { type: 'string', format: 'email' },
        password: { type: 'string', format: 'password' },
        rememberMe: { type: 'boolean', default: true, description: 'false: la sesión termina al cerrar el navegador' },
      },
    },
    SocialSignInInput: {
      type: 'object',
      required: ['provider'],
      properties: {
        provider: { type: 'string', enum: ['google'] },
        callbackURL: {
          type: 'string',
          description: 'A dónde vuelve el navegador con la sesión iniciada. Tiene que ser del frontend.',
          example: 'http://localhost:5173/',
        },
        errorCallbackURL: {
          type: 'string',
          description: 'A dónde vuelve si algo falla, con ?error=<código>. Tiene que ser del frontend.',
          example: 'http://localhost:5173/ingresar',
        },
      },
    },
    SocialSignInResult: {
      type: 'object',
      required: ['url', 'redirect'],
      properties: {
        url: { type: 'string', format: 'uri', description: 'Página de Google para elegir la cuenta' },
        redirect: { type: 'boolean', example: true, description: 'Siempre true: el navegador tiene que ir a url' },
      },
    },
    AuthUser: {
      type: 'object',
      required: ['id', 'name', 'email', 'role', 'createdAt'],
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
        emailVerified: { type: 'boolean' },
        role: { type: 'string', enum: [...ROLES], description: 'user por defecto; admin entra al panel' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' },
      },
    },
    AuthResult: {
      type: 'object',
      required: ['user'],
      properties: {
        token: { type: 'string', description: 'Token de la sesión (el mismo que va en la cookie)' },
        user: definitionRef('AuthUser'),
      },
    },
    CurrentSession: {
      type: 'object',
      required: ['session', 'user'],
      properties: {
        session: {
          type: 'object',
          required: ['id', 'userId', 'expiresAt'],
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            expiresAt: { type: 'string', format: 'date-time' },
            ipAddress: { type: 'string' },
            userAgent: { type: 'string' },
          },
        },
        user: definitionRef('AuthUser'),
      },
    },
    AuthError: {
      type: 'object',
      required: ['message', 'code'],
      properties: {
        message: { type: 'string', example: 'Invalid email or password' },
        code: { type: 'string', example: 'INVALID_EMAIL_OR_PASSWORD' },
      },
    },
  },
};
