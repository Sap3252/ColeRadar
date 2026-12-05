import { MessageCircle, X } from 'lucide-react'
import { useEffect } from 'react'
import { chatToggled, ownerChanged } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { Button } from '@/components/ui/button'
import { useAuthSession } from '@/hooks/useAuthSession'
import { cn } from '@/lib/utils'
import { AssistantPanel } from './AssistantPanel'
import { useOpenAssistantFromUrl } from './assistantUrl'

/** Botón flotante del asistente (RF-14), en todas las pantallas, y su panel. */
export function AssistantWidget() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector((state) => state.chat.isOpen)
  const { session, isLoading } = useAuthSession()
  const userId = session?.user.id ?? null
  useOpenAssistantFromUrl(isLoading)

  // La conversación es de quien la empezó: al cerrar sesión o entrar con otra cuenta, se borra.
  useEffect(() => {
    dispatch(ownerChanged(userId))
  }, [dispatch, userId])

  return (
    <>
      {isOpen && <AssistantPanel isLoggedIn={userId !== null} />}
      <Button
        className={cn(
          ASPHALT_SURFACE,
          'fixed right-4 bottom-4 z-[1100] size-14 rounded-full text-signal shadow-lg hover:bg-asphalt/90',
          // En el celular el panel ocupa la pantalla y tiene su propio botón para cerrar.
          isOpen && 'max-sm:hidden',
        )}
        aria-label={isOpen ? 'Cerrar el asistente' : 'Abrir el asistente'}
        aria-expanded={isOpen}
        aria-controls="assistant-panel"
        onClick={() => dispatch(chatToggled())}
      >
        {isOpen ? <X className="size-6" /> : <MessageCircle className="size-6" />}
      </Button>
    </>
  )
}
