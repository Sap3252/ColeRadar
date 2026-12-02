import { Bot, RotateCcw, X } from 'lucide-react'
import { chatClosed, conversationReset } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { AssistantLoginPrompt } from './AssistantLoginPrompt'
import { ChatConversation } from './ChatConversation'

interface AssistantPanelProps {
  isLoggedIn: boolean
}

export function AssistantPanel({ isLoggedIn }: AssistantPanelProps) {
  const dispatch = useAppDispatch()
  const hasConversation = useAppSelector((state) => state.chat.entries.length > 0)
  const isThinking = useAppSelector((state) => state.chat.isThinking)

  return (
    <aside
      id="assistant-panel"
      aria-label="Asistente de ColeRadar"
      className={
        // Celular: hoja que sube desde abajo. Computadora: tarjeta arriba del botón flotante.
        // z-[1100]: por encima de los controles de los mapas de Leaflet, que usan 1000.
        'fixed z-[1100] flex flex-col border bg-background shadow-xl ' +
        'max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[85dvh] max-sm:rounded-t-2xl ' +
        'sm:right-4 sm:bottom-22 sm:h-[min(600px,calc(100dvh-7rem))] sm:w-96 sm:rounded-2xl'
      }
    >
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Bot className="size-5 text-primary" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-sm font-semibold">Asistente</h2>
          <p className="text-xs text-muted-foreground">Colectivos, paradas y cómo llegar</p>
        </div>
        {isLoggedIn && hasConversation && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Empezar una conversación nueva"
            title="Conversación nueva"
            disabled={isThinking}
            onClick={() => dispatch(conversationReset())}
          >
            <RotateCcw />
          </Button>
        )}
        <Button variant="ghost" size="icon-sm" aria-label="Cerrar el asistente" onClick={() => dispatch(chatClosed())}>
          <X />
        </Button>
      </header>
      {isLoggedIn ? <ChatConversation /> : <AssistantLoginPrompt />}
    </aside>
  )
}
