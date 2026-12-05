import Anthropic from '@anthropic-ai/sdk';
import {
  isBrowserToolName,
  MAX_AGENT_STEPS,
  type ChatRequestInput,
  type ChatResponse,
  type ChatToolCall,
  type ChatToolResult,
  type Coordinates,
} from '@coleradar/shared';
import { getAnthropicClient } from '../../config/anthropic.js';
import { HttpError } from '../../utils/HttpError.js';
import { buildContextNote, SYSTEM_PROMPT } from './chatPrompt.js';
import { getBackendTool, TOOL_DEFINITIONS } from './chatTools.js';
import { hasLeakedToolMarkup, stripLeakedToolMarkup } from './leakedToolMarkup.js';
import { isTranscriptSigned, signTranscript } from './transcriptSignature.js';

// El agente del asistente (RF-14): consulta a Claude con las herramientas, ejecuta las del backend y,
// cuando Claude pide una del navegador, corta y se la devuelve al navegador (ver shared/chat.ts).

// El historial solo tiene mensajes del usuario y de Claude: las instrucciones van aparte, en system.
type MessageParam = Extract<Anthropic.Beta.BetaMessageParam, { role: 'user' | 'assistant' }>;
type ContentBlock = Anthropic.Beta.BetaContentBlock;
type ToolUseBlock = Anthropic.Beta.BetaToolUseBlock;
type ToolResultBlock = Anthropic.Beta.BetaToolResultBlockParam;

const MODEL = 'claude-opus-5-5';
const MAX_TOKENS = 16_000;
// Un chat tiene que responder rápido, y elegir y encadenar herramientas no necesita pensar mucho.
const EFFORT = 'low';
// Si el modelo declina una consulta, la API la reintenta sola con otro modelo (fallback del servidor).
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

const REFUSAL_MESSAGE = 'No puedo ayudarte con eso. Preguntame por colectivos, paradas o cómo llegar a un lugar de Rosario.';
const TOO_LONG_MESSAGE = 'La respuesta me salió demasiado larga. ¿Me lo preguntás de forma más concreta?';
const TOO_MANY_STEPS_MESSAGE =
  'Di muchas vueltas y no llegué a una respuesta. ¿Me lo preguntás de otra forma, con una esquina o un lugar concreto?';
const EMPTY_ANSWER_MESSAGE = 'No supe qué responder. ¿Me lo preguntás de otra forma?';
const UNFINISHED_LOOKUP_MESSAGE = 'Me trabé buscando eso. ¿Me lo preguntás de nuevo?';
const TOOL_FAILED_MESSAGE = 'La herramienta falló por un error interno. Probá de nuevo en un rato.';
const ABANDONED_TOOL_MESSAGE = 'El usuario hizo otra pregunta antes de que terminara esta consulta.';
const TOOL_RESULTS_MISMATCH_MESSAGE = 'Los resultados no corresponden a las herramientas que pidió el asistente';
const INVALID_CONVERSATION_MESSAGE = 'No pudimos seguir esta conversación. Empezá una nueva.';
const INVALID_KEY_MESSAGE = 'El asistente no está disponible: la clave de Anthropic no es válida.';
const BUSY_MESSAGE = 'El asistente está con mucha demanda. Probá de nuevo en un minuto.';
const UNAVAILABLE_MESSAGE = 'El asistente no responde en este momento. Probá de nuevo en un rato.';

const TOOL_NAMES: ReadonlySet<string> = new Set(TOOL_DEFINITIONS.map(({ name }) => name));

const isToolUse = (block: ContentBlock): block is ToolUseBlock => block.type === 'tool_use';

const toToolResult = (toolUseId: string, content: string, isError: boolean): ToolResultBlock => ({
  type: 'tool_result',
  tool_use_id: toolUseId,
  content,
  is_error: isError,
});

const toQuestion = (text: string, location: Coordinates | undefined): MessageParam => ({
  role: 'user',
  content: [
    { type: 'text', text: buildContextNote(location, new Date()) },
    { type: 'text', text },
  ],
});

const contentBlocks = ({ content }: MessageParam) => (Array.isArray(content) ? content : []);

/** Una pregunta del usuario tiene texto; los mensajes con resultados de herramientas, no. */
const isQuestion = (message: MessageParam) =>
  message.role === 'user' &&
  (typeof message.content === 'string' || contentBlocks(message).some((block) => block.type === 'text'));

/** Consultas a Claude desde la última pregunta: cada una dejó un mensaje del asistente. */
function countStepsSinceQuestion(messages: MessageParam[]): number {
  let steps = 0;
  for (let index = messages.length - 1; index >= 0 && !isQuestion(messages[index]); index--) {
    if (messages[index].role === 'assistant') steps++;
  }
  return steps;
}

/** Herramientas del navegador que pidió la última respuesta de Claude y todavía no tienen resultado. */
function getPendingBrowserCallIds(messages: MessageParam[]): string[] {
  const answered = new Set<string>();
  for (let index = messages.length - 1; index >= 0; index--) {
    const blocks = contentBlocks(messages[index]);
    if (messages[index].role === 'assistant') {
      return blocks.flatMap((block) =>
        block.type === 'tool_use' && isBrowserToolName(block.name) && !answered.has(block.id) ? [block.id] : [],
      );
    }
    for (const block of blocks) if (block.type === 'tool_result') answered.add(block.tool_use_id);
  }
  return [];
}

/**
 * Suma los resultados al mensaje que ya tiene los de las herramientas del backend de esa misma vuelta:
 * todos los resultados de una respuesta de Claude van juntos en un solo mensaje.
 */
function appendToolResults(messages: MessageParam[], results: ToolResultBlock[]) {
  const last = messages[messages.length - 1];
  const lastHasResults = last?.role === 'user' && contentBlocks(last).some((block) => block.type === 'tool_result');
  if (lastHasResults) messages[messages.length - 1] = { role: 'user', content: [...contentBlocks(last), ...results] };
  else messages.push({ role: 'user', content: results });
}

function addBrowserToolResults(messages: MessageParam[], results: ChatToolResult[]) {
  const pendingIds = getPendingBrowserCallIds(messages);
  const resultIds = new Set(results.map(({ toolUseId }) => toolUseId));
  const matches = pendingIds.length === resultIds.size && pendingIds.every((id) => resultIds.has(id));
  if (!matches) throw new HttpError(400, TOOL_RESULTS_MISMATCH_MESSAGE);

  appendToolResults(
    messages,
    results.map(({ toolUseId, content, isError }) => toToolResult(toolUseId, content, isError)),
  );
}

/** Si el navegador no llegó a mandar resultados, Claude igual necesita una respuesta para cada pedido. */
function closeAbandonedCalls(messages: MessageParam[]) {
  const pendingIds = getPendingBrowserCallIds(messages);
  if (pendingIds.length === 0) return;
  appendToolResults(
    messages,
    pendingIds.map((id) => toToolResult(id, ABANDONED_TOOL_MESSAGE, true)),
  );
}

function toChatError(error: unknown): unknown {
  if (error instanceof HttpError) return error;
  // La API rechazó la conversación entera: no se puede seguir, hay que empezar otra.
  if (error instanceof Anthropic.BadRequestError) {
    console.error('Anthropic rechazó la conversación:', error.message);
    return new HttpError(400, INVALID_CONVERSATION_MESSAGE);
  }
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    console.error('Anthropic rechazó la clave:', error.message);
    return new HttpError(503, INVALID_KEY_MESSAGE);
  }
  if (error instanceof Anthropic.RateLimitError) return new HttpError(503, BUSY_MESSAGE);
  // Errores del servidor de Anthropic o de conexión.
  if (error instanceof Anthropic.APIError) {
    console.error('Falló el pedido a Anthropic:', error.message);
    return new HttpError(503, UNAVAILABLE_MESSAGE);
  }
  return error;
}

async function askClaude(messages: MessageParam[]) {
  try {
    return await getAnthropicClient().beta.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      betas: [FALLBACK_BETA],
      fallbacks: 'default',
      output_config: { effort: EFFORT },
      // Reutiliza las instrucciones, las herramientas y la conversación de la consulta anterior.
      cache_control: { type: 'ephemeral' },
      system: SYSTEM_PROMPT,
      tools: TOOL_DEFINITIONS,
      messages,
    });
  } catch (error) {
    throw toChatError(error);
  }
}

async function runBackendTool({ id, name, input }: ToolUseBlock): Promise<ToolResultBlock> {
  const tool = getBackendTool(name);
  if (!tool) return toToolResult(id, `No existe la herramienta ${name}.`, true);

  try {
    const { content, isError } = await tool.run(input);
    return toToolResult(id, content, isError);
  } catch (error) {
    // Un error inesperado (por ejemplo, de la base) se le cuenta a Claude para que se lo diga al usuario.
    console.error(`Falló la herramienta ${name}:`, error);
    return toToolResult(id, TOOL_FAILED_MESSAGE, true);
  }
}

const toBrowserCall = ({ id, name, input }: ToolUseBlock): ChatToolCall | null =>
  isBrowserToolName(name) ? { id, name, input } : null;

function getAnswerText({ content, model }: Anthropic.Beta.BetaMessage): string {
  const text = content
    .flatMap((block) => (block.type === 'text' ? [block.text] : []))
    .join('\n\n')
    .trim();
  if (!text) return EMPTY_ANSWER_MESSAGE;
  if (!hasLeakedToolMarkup(text)) return text;

  // El modelo queda en el log: con fallbacks, la respuesta puede venir de otro modelo que no es MODEL.
  console.warn(`Claude (${model}) escribió un pedido de herramienta como texto; se limpió antes de responder.`);
  return stripLeakedToolMarkup(text, TOOL_NAMES) ?? UNFINISHED_LOOKUP_MESSAGE;
}

/** Cómo terminó la vuelta del agente: el historial se firma después, en chat(). */
type AgentResult = Omit<ChatResponse, 'signature'>;

const answer = (messages: MessageParam[], text: string): AgentResult => ({
  transcript: messages,
  reply: { type: 'answer', text },
});

/** Consulta a Claude hasta que responde o pide herramientas del navegador. */
async function runAgent(messages: MessageParam[]): Promise<AgentResult> {
  while (countStepsSinceQuestion(messages) < MAX_AGENT_STEPS) {
    const response = await askClaude(messages);
    // Una respuesta cortada puede traer un pedido de herramienta a medio armar: no se guarda ni se usa.
    if (response.stop_reason === 'refusal') return answer(messages, REFUSAL_MESSAGE);
    if (response.stop_reason === 'max_tokens') return answer(messages, TOO_LONG_MESSAGE);

    // Se guarda la respuesta entera, con el razonamiento: Claude lo necesita igual en la consulta siguiente.
    messages.push({ role: 'assistant', content: response.content });
    const toolUses = response.content.filter(isToolUse);
    if (toolUses.length === 0) return answer(messages, getAnswerText(response));

    const browserCalls = toolUses.flatMap((toolUse) => toBrowserCall(toolUse) ?? []);
    const backendUses = toolUses.filter(({ name }) => !isBrowserToolName(name));
    const backendResults = await Promise.all(backendUses.map(runBackendTool));
    if (backendResults.length > 0) appendToolResults(messages, backendResults);

    if (browserCalls.length > 0) return { transcript: messages, reply: { type: 'tool_calls', calls: browserCalls } };
  }
  return answer(messages, TOO_MANY_STEPS_MESSAGE);
}

export async function chat(
  { transcript, signature, message, toolResults, location }: ChatRequestInput,
  userId: string,
): Promise<ChatResponse> {
  // Con la firma válida, el historial es el que armó este backend para este usuario.
  if (!isTranscriptSigned(userId, transcript, signature)) throw new HttpError(400, INVALID_CONVERSATION_MESSAGE);
  const messages = [...transcript] as MessageParam[];

  if (message !== undefined) {
    closeAbandonedCalls(messages);
    messages.push(toQuestion(message, location));
  } else {
    addBrowserToolResults(messages, toolResults ?? []);
  }
  const result = await runAgent(messages);
  return { ...result, signature: signTranscript(userId, result.transcript) };
}
