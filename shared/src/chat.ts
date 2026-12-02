import { z } from 'zod'
import type { BrowserToolName } from './assistantTools.js'
import { coordinatesSchema } from './location.js'

// Contrato de POST /api/chat, el asistente (RF-14). El backend no guarda nada entre pedidos: el
// navegador guarda el historial (transcript) que le devuelve cada respuesta y lo manda en el pedido
// siguiente sin tocarlo, sumando solo una pregunta nueva o los resultados de sus herramientas. Cada
// respuesta trae también la firma (signature) del historial, que vuelve con él: así el backend solo
// acepta conversaciones que armó él mismo, para ese mismo usuario.
//
// Ida y vuelta de una pregunta:
// 1. { transcript, signature, message } → el backend consulta a Claude y ejecuta sus herramientas.
//    En la primera pregunta, transcript va vacío y sin firma.
// 2. Si Claude pide una herramienta del navegador (BROWSER_TOOLS), responde reply.type 'tool_calls'.
// 3. El navegador las ejecuta y manda { transcript, signature, toolResults } con lo que devolvió cada una.
// 4. Se repite hasta reply.type 'answer', con un máximo de MAX_AGENT_STEPS consultas a Claude.

export const MAX_CHAT_MESSAGE_LENGTH = 500
/** Una conversación más larga cuesta más en cada pregunta: pasado este tope, se empieza otra. */
export const MAX_CHAT_TRANSCRIPT_MESSAGES = 200
/** Consultas a Claude por pregunta, contando las vueltas por herramientas. */
export const MAX_AGENT_STEPS = 8
const MAX_TOOL_RESULT_LENGTH = 20_000
// Un HMAC-SHA256 en base64url ocupa 43 caracteres: el resto es margen.
const MAX_SIGNATURE_LENGTH = 100

export const chatMessageSchema = z
  .string()
  .trim()
  .min(1, 'Escribí una pregunta')
  .max(MAX_CHAT_MESSAGE_LENGTH, `La pregunta no puede superar los ${MAX_CHAT_MESSAGE_LENGTH} caracteres`)

/**
 * Un mensaje del historial en el formato de la API de Anthropic. Para el navegador es opaco: lo guarda
 * y lo devuelve igual, porque Claude rechaza un razonamiento previo que llegue modificado.
 */
const transcriptMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.unknown(),
})

const toolResultSchema = z.object({
  /** El id del pedido de herramienta (ChatToolCall.id) que responde. */
  toolUseId: z.string().min(1),
  content: z.string().max(MAX_TOOL_RESULT_LENGTH),
  isError: z.boolean(),
})

export const chatRequestSchema = z
  .object({
    transcript: z
      .array(transcriptMessageSchema)
      .max(MAX_CHAT_TRANSCRIPT_MESSAGES, 'La conversación es demasiado larga: empezá una nueva'),
    /** La firma que vino con transcript en la respuesta anterior. Sin historial, no hace falta. */
    signature: z.string().max(MAX_SIGNATURE_LENGTH).optional(),
    /** Pregunta nueva del usuario. */
    message: chatMessageSchema.optional(),
    /** Resultados de las herramientas del navegador que pidió la respuesta anterior. */
    toolResults: z.array(toolResultSchema).min(1).optional(),
    /** Ubicación del usuario, solo si dio permiso: para "estoy acá" o "cerca mío". */
    location: coordinatesSchema.optional(),
  })
  .refine(({ message, toolResults }) => (message === undefined) !== (toolResults === undefined), {
    message: 'Mandá una pregunta nueva o los resultados de las herramientas, no las dos cosas',
  })

export type ChatTranscriptMessage = z.infer<typeof transcriptMessageSchema>
export type ChatToolResult = z.infer<typeof toolResultSchema>
export type ChatRequest = z.input<typeof chatRequestSchema>
export type ChatRequestInput = z.infer<typeof chatRequestSchema>

/** Una herramienta que Claude le pide al navegador. input lo arma Claude: se valida antes de usarlo. */
export interface ChatToolCall {
  id: string
  name: BrowserToolName
  input: unknown
}

export type ChatReply = { type: 'answer'; text: string } | { type: 'tool_calls'; calls: ChatToolCall[] }

export interface ChatResponse {
  /** El historial completo para mandar en el pedido siguiente. */
  transcript: ChatTranscriptMessage[]
  /** La firma de transcript: va junto con él en el pedido siguiente. */
  signature: string
  reply: ChatReply
}
