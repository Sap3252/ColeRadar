import { BROWSER_TOOL_NAMES, chatRequestSchema, MAX_AGENT_STEPS } from '@coleradar/shared';
import {
  definitionRef,
  ERROR_RESPONSES,
  jsonBodyParameter,
  jsonResponse,
  SESSION_REQUIRED,
  toSwaggerSchema,
  type DocsSection,
} from '../../docs/swaggerSchemas.js';

const TAG = 'Asistente';

const errorWith = (description: string) => ({ description, schema: definitionRef('ErrorResponse') });

export const chatDocs: DocsSection = {
  tag: {
    name: TAG,
    description:
      'Asistente conversacional (RF-14): responde sobre paradas, arribos, avisos y cómo llegar usando ' +
      'herramientas. Solo para usuarios logueados.',
  },
  paths: {
    '/chat': {
      post: {
        tags: [TAG],
        summary: 'Hacerle una pregunta al asistente',
        description:
          'El backend no guarda la conversación: cada respuesta trae el transcript completo y su signature, ' +
          'que se mandan sin cambios en el pedido siguiente. Un transcript con la firma de otro usuario o ' +
          'modificado se rechaza con 400. Para una pregunta nueva se manda message; si la respuesta ' +
          'anterior fue tool_calls, el navegador ejecuta esas herramientas (consultan a la Municipalidad, ' +
          'que no les responde a los servidores) y manda toolResults. Se repite hasta reply.type answer, ' +
          `con un máximo de ${MAX_AGENT_STEPS} consultas al modelo por pregunta. Para la primera pregunta, ` +
          'transcript es [] y no lleva signature.',
        security: SESSION_REQUIRED,
        parameters: [jsonBodyParameter('ChatRequest')],
        responses: {
          200: jsonResponse('La respuesta o las herramientas a ejecutar', definitionRef('ChatResponse')),
          400: ERROR_RESPONSES.badRequest,
          401: ERROR_RESPONSES.unauthorized,
          413: errorWith('La conversación superó 1 MB: hay que empezar una nueva'),
          429: errorWith('El usuario hizo demasiadas consultas en la última hora'),
          503: errorWith('Anthropic no responde o falta configurar ANTHROPIC_API_KEY'),
        },
      },
    },
  },
  definitions: {
    ChatRequest: toSwaggerSchema(chatRequestSchema),
    ChatResponse: {
      type: 'object',
      required: ['transcript', 'signature', 'reply'],
      properties: {
        transcript: {
          type: 'array',
          items: { type: 'object' },
          description: 'Historial en el formato de la API de Anthropic, para mandar en el pedido siguiente',
        },
        signature: {
          type: 'string',
          description: 'Firma del transcript para el usuario logueado: va junto con él en el pedido siguiente',
        },
        reply: definitionRef('ChatReply'),
      },
    },
    ChatReply: {
      type: 'object',
      required: ['type'],
      properties: {
        type: { type: 'string', enum: ['answer', 'tool_calls'] },
        text: { type: 'string', description: 'Solo en answer: la respuesta para mostrar' },
        calls: {
          type: 'array',
          items: definitionRef('ChatToolCall'),
          description: 'Solo en tool_calls: las herramientas que tiene que ejecutar el navegador',
        },
      },
    },
    ChatToolCall: {
      type: 'object',
      required: ['id', 'name', 'input'],
      properties: {
        id: { type: 'string', description: 'Se devuelve como toolUseId en toolResults' },
        name: { type: 'string', enum: [...BROWSER_TOOL_NAMES] },
        input: { type: 'object', description: 'Los datos que armó el modelo; se validan antes de usarlos' },
      },
    },
  },
};
