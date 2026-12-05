import { RotateCcw, X } from 'lucide-react'
import { chatClosed, conversationReset } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { AssistantAvatar } from './AssistantAvatar'
import { AssistantLoginPrompt } from './AssistantLoginPrompt'
import { ChatConversation } from './ChatConversation'

// Sobre el fondo oscuro, el gris de "ghost" al pasar el mouse no se ve: se aclara el fondo.
const HEADER_BUTTON =
  'text-asphalt-foreground hover:bg-asphalt-foreground/10 hover:text-asphalt-foreground dark:hover:bg-asphalt-foreground/10'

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
        // overflow-hidden: el encabezado oscuro respeta las esquinas redondeadas.
        'fixed z-[1100] flex flex-col overflow-hidden border bg-background shadow-xl ' +
        'max-sm:inset-x-0 max-sm:bottom-0 max-sm:h-[85dvh] max-sm:rounded-t-2xl ' +
        'sm:right-4 sm:bottom-22 sm:h-[min(600px,calc(100dvh-7rem))] sm:w-96 sm:rounded-2xl'
      }
    >
      <header className={cn(ASPHALT_SURFACE, 'flex items-center gap-3 px-4 py-3')}>
        <AssistantAvatar className="ring-1 ring-asphalt-foreground/20" />
        <div className="flex-1">
          <h2 className="font-heading text-xl leading-tight font-bold">Asistente</h2>
          <p className="text-xs text-asphalt-foreground/70">Colectivos, paradas y cómo llegar</p>
        </div>
        {isLoggedIn && hasConversation && (
          <Button
            variant="ghost"
            size="icon-sm"
            className={HEADER_BUTTON}
            aria-label="Empezar una conversación nueva"
            title="Conversación nueva"
            disabled={isThinking}
            onClick={() => dispatch(conversationReset())}
          >
            <RotateCcw />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          className={HEADER_BUTTON}
          aria-label="Cerrar el asistente"
          onClick={() => dispatch(chatClosed())}
        >
          <X />
        </Button>
      </header>
      {isLoggedIn ? <ChatConversation /> : <AssistantLoginPrompt />}
    </aside>
  )
}
