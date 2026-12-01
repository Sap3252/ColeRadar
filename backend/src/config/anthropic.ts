import Anthropic from '@anthropic-ai/sdk';
import { HttpError } from '../utils/HttpError.js';
import { env } from './env.js';

// Cliente de la API de Anthropic (Claude), compartido por todo lo que usa el LLM: los borradores de
// avisos (RF-21) y el asistente del chat. Se crea recién cuando se usa, así el servidor arranca aunque
// falte la clave.
const MISSING_KEY_MESSAGE = 'Falta configurar ANTHROPIC_API_KEY en el servidor para usar el LLM.';

let client: Anthropic | undefined;

export function getAnthropicClient(): Anthropic {
  if (!env.ANTHROPIC_API_KEY) throw new HttpError(503, MISSING_KEY_MESSAGE);
  client ??= new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  return client;
}
