import type { ChatEntry } from '@/app/chatSlice'
import { cn } from '@/lib/utils'

export function ChatBubble({ role, text, isError = false }: Omit<ChatEntry, 'id'>) {
  return (
    <li
      className={cn(
        // El asistente responde en texto plano: los saltos de línea y las listas con guiones se respetan.
        'max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap',
        role === 'user' ? 'self-end bg-primary text-primary-foreground' : 'self-start bg-muted',
        isError && 'bg-destructive/10 text-destructive',
      )}
    >
      <span className="sr-only">{role === 'user' ? 'Vos: ' : 'Asistente: '}</span>
      {text}
    </li>
  )
}
