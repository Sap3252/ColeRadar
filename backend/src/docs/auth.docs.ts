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
