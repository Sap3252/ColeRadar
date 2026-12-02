import {
  MAX_AGENT_STEPS,
  MAX_CHAT_TRANSCRIPT_MESSAGES,
  type BrowserToolName,
  type ChatToolCall,
  type ChatToolResult,
} from '@coleradar/shared'
import { answered, failed, questionAsked, toolsRequested } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { runBrowserTool } from '@/services/assistant/runBrowserTool'
import { useSendChatMutation } from '@/services/chatApi'

const HTTP_PAYLOAD_TOO_LARGE = 413
// Una pregunta suma su texto y, por cada paso del agente, una respuesta de Claude y sus resultados.
const MESSAGES_PER_QUESTION = 1 + MAX_AGENT_STEPS * 2

const TOO_LONG_MESSAGE = 'La conversación es muy larga. Empezá una nueva con el botón de arriba.'
const TOO_MANY_ROUNDS_MESSAGE = 'El asistente dio demasiadas vueltas sin responder. Probá preguntarlo de otra forma.'

/** Lo que se muestra mientras el navegador ejecuta cada herramienta. */
const TOOL_ACTIVITIES: Record<BrowserToolName, string> = {
  geocodificar: 'Buscando la dirección…',
  como_llego: 'Armando el viaje…',
  proximos_arribos: 'Consultando los arribos…',
}

async function runCall({ id, name, input }: ChatToolCall): Promise<ChatToolResult> {
  const { content, isError } = await runBrowserTool(name, input)
  return { toolUseId: id, content, isError }
}

function getChatErrorMessage(error: unknown): string {
  if (getApiErrorStatus(error) === HTTP_PAYLOAD_TOO_LARGE) return TOO_LONG_MESSAGE
  return getApiErrorMessage(error)
}

/**
 * Le hace una pregunta al asistente. Mientras el backend pida herramientas del navegador (las que
 * consultan a la Municipalidad), las ejecuta y le manda los resultados, hasta que llega la respuesta.
 */
export function useAssistantChat() {
  const dispatch = useAppDispatch()
  const transcript = useAppSelector((state) => state.chat.transcript)
  const signature = useAppSelector((state) => state.chat.signature)
  const location = useAppSelector((state) => state.chat.location)
  const [sendChat] = useSendChatMutation()

  const ask = async (question: string) => {
    dispatch(questionAsked(question))
    // Mejor avisar antes que dejar la pregunta por la mitad cuando el historial llegue al tope.
    if (transcript.length + MESSAGES_PER_QUESTION > MAX_CHAT_TRANSCRIPT_MESSAGES) {
      dispatch(failed(TOO_LONG_MESSAGE))
      return
    }

    try {
      let response = await sendChat({
        transcript,
        signature: signature ?? undefined,
        message: question,
        location: location ?? undefined,
      }).unwrap()
      // El backend corta a los MAX_AGENT_STEPS pasos: este tope solo evita un ida y vuelta sin fin si fallara.
      for (let round = 0; response.reply.type === 'tool_calls'; round++) {
        if (round >= MAX_AGENT_STEPS) {
          dispatch(failed(TOO_MANY_ROUNDS_MESSAGE))
          return
        }
        const { transcript: nextTranscript, signature: nextSignature, reply } = response
        dispatch(
          toolsRequested({
            transcript: nextTranscript,
            signature: nextSignature,
            activity: TOOL_ACTIVITIES[reply.calls[0].name],
          }),
        )
        const toolResults = await Promise.all(reply.calls.map(runCall))
        response = await sendChat({ transcript: nextTranscript, signature: nextSignature, toolResults }).unwrap()
      }
      dispatch(answered({ transcript: response.transcript, signature: response.signature, text: response.reply.text }))
    } catch (error) {
      dispatch(failed(getChatErrorMessage(error)))
    }
  }

  return { ask }
}
