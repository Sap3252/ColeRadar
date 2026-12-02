import { LoaderCircle } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useAppSelector } from '@/app/hooks'
import { useAssistantChat } from '@/hooks/useAssistantChat'
import { ChatBubble } from './ChatBubble'
import { ChatInput } from './ChatInput'
import { ChatLocationToggle } from './ChatLocationToggle'
import { ChatSuggestions } from './ChatSuggestions'

const DEFAULT_ACTIVITY = 'Pensando…'

export function ChatConversation() {
  const { entries, isThinking, activity } = useAppSelector((state) => state.chat)
  const { ask } = useAssistantChat()
  const endRef = useRef<HTMLDivElement>(null)

  // Cada mensaje nuevo, o un cambio en lo que está haciendo el asistente, se lleva a la vista.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [entries.length, isThinking, activity])

  return (
    <>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {entries.length === 0 && !isThinking ? (
          <ChatSuggestions onSelect={ask} />
        ) : (
          <ul className="flex flex-col gap-3" aria-live="polite">
            {entries.map(({ id, role, text, isError }) => (
              <ChatBubble key={id} role={role} text={text} isError={isError} />
            ))}
          </ul>
        )}
        {isThinking && (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
            {activity ?? DEFAULT_ACTIVITY}
          </p>
        )}
        <div ref={endRef} />
      </div>
      <div className="flex flex-col gap-2 border-t px-4 py-3">
        <ChatLocationToggle />
        <ChatInput onSend={ask} disabled={isThinking} />
      </div>
    </>
  )
}
