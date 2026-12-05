import type { ChatEntry } from '@/app/chatSlice'
import { cn } from '@/lib/utils'
import { AssistantAnswer } from './AssistantAnswer'
import { AssistantBubble } from './AssistantBubble'
import { CHAT_BUBBLE } from './chatBubbleStyles'

/** Un mensaje de la conversación: los tuyos a la derecha y los del asistente a la izquierda, con su avatar. */
export function ChatBubble({ role, text, isError = false }: Omit<ChatEntry, 'id'>) {
  if (role === 'user') {
    return (
      <li className={cn(CHAT_BUBBLE, 'max-w-[85%] self-end rounded-br-md bg-primary text-primary-foreground')}>
        <span className="sr-only">Vos: </span>
        {text}
      </li>
    )
  }

  return (
    <li className="flex flex-col">
      <AssistantBubble isError={isError}>
        <span className="sr-only">Asistente: </span>
        {/* Los errores son mensajes de la app, no respuestas: van sin carteles. */}
        {isError ? text : <AssistantAnswer text={text} />}
      </AssistantBubble>
    </li>
  )
}
