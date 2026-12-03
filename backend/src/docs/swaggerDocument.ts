import type { OpenAPIV2 } from 'openapi-types';
import { chatDocs } from '../modules/assistant/chat.docs.js';
import { noticeDocs } from '../modules/notices/notice.docs.js';
import { noticeSuggestionDocs } from '../modules/noticeSuggestions/noticeSuggestion.docs.js';
import { placeDocs } from '../modules/places/place.docs.js';
import { sessionDocs } from '../modules/sessions/session.docs.js';
import { transitDocs } from '../modules/transit/transit.docs.js';
import { uploadDocs } from '../modules/uploads/upload.docs.js';
import { userDocs } from '../modules/users/user.docs.js';
import { authDocs } from './auth.docs.js';
import { healthDocs } from './health.docs.js';
import { COMMON_DEFINITIONS, SESSION_SECURITY_NAME, type DocsSection } from './swaggerSchemas.js';

// Documentación de la API en Swagger 2.0 (RF-18), servida en /api/docs. Cada módulo documenta sus
// rutas en su *.docs.ts; para sumar uno, se agrega a SECTIONS.

const API_VERSION = '1.0.0';

const SECTIONS: DocsSection[] = [
  healthDocs,
  authDocs,
  noticeDocs,
  noticeSuggestionDocs,
  placeDocs,
  transitDocs,
  chatDocs,
  userDocs,
  sessionDocs,
  uploadDocs,
];

export const swaggerDocument: OpenAPIV2.Document = {
  swagger: '2.0',
  info: {
    title: 'API de ColeRadar',
    version: API_VERSION,
    description:
      'Transporte urbano de Rosario: avisos de servicio, lugares de interés, líneas, recorridos y paradas. ' +
      'Los errores de la API responden { error, details? }; los de /auth, { message, code }.\n\n' +
      'Para probar las rutas de admin: iniciá sesión con POST /auth/sign-in/email desde esta misma página y ' +
      'la cookie de sesión se manda sola en los pedidos siguientes.',
  },
  // Sin host: se usa el mismo servidor que sirve la documentación (local o Render).
  basePath: '/api',
  consumes: ['application/json'],
  produces: ['application/json'],
  securityDefinitions: {
    [SESSION_SECURITY_NAME]: {
      type: 'apiKey',
      in: 'header',
      name: 'Cookie',
      description:
        'Cookie de sesión de Better Auth (better-auth.session_token). El navegador la manda sola después de ' +
        'iniciar sesión: no hace falta cargarla a mano.',
    },
  },
  tags: SECTIONS.map(({ tag }) => tag),
  paths: Object.assign({}, ...SECTIONS.map(({ paths }) => paths)),
  definitions: Object.assign({ ...COMMON_DEFINITIONS }, ...SECTIONS.map(({ definitions }) => definitions)),
};
