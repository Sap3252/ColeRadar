import { createHmac, timingSafeEqual } from 'node:crypto';
import type { ChatTranscriptMessage } from '@coleradar/shared';
import { env } from '../../config/env.js';

// El historial del asistente viaja por el navegador, que podría mandar uno armado a mano: con imágenes,
// documentos o respuestas que Claude nunca dio, y pagado con nuestra clave de Anthropic. Por eso cada
// respuesta lo firma, y el backend solo sigue conversaciones con una firma suya y del mismo usuario.

// Clave propia del asistente, derivada del secreto de Better Auth: no suma otra variable de entorno, y
// una firma de conversación no sirve para nada de Better Auth (ni al revés).
const SIGNING_KEY = createHmac('sha256', env.BETTER_AUTH_SECRET).update('coleradar:chat-transcript').digest();

/** HMAC-SHA256 del usuario y su historial: con el usuario adentro, nadie puede seguir la conversación de otro. */
export function signTranscript(userId: string, transcript: readonly ChatTranscriptMessage[]): string {
  return createHmac('sha256', SIGNING_KEY).update(JSON.stringify([userId, transcript])).digest('base64url');
}

/** La primera pregunta llega sin historial, y entonces no hay nada que firmar. */
export function isTranscriptSigned(
  userId: string,
  transcript: readonly ChatTranscriptMessage[],
  signature: string | undefined,
): boolean {
  if (transcript.length === 0) return true;
  if (signature === undefined) return false;

  const expected = Buffer.from(signTranscript(userId, transcript));
  const received = Buffer.from(signature);
  // timingSafeEqual exige el mismo largo, y compara sin revelar por el tiempo cuántos caracteres coinciden.
  return expected.length === received.length && timingSafeEqual(expected, received);
}
