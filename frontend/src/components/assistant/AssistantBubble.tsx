import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { AssistantAvatar } from './AssistantAvatar'
import { CHAT_BUBBLE } from './chatBubbleStyles'

interface AssistantBubbleProps {
  isError?: boolean
  children: ReactNode
}

/** Burbuja del asistente, con su avatar al costado. También la usa el aviso de que está pensando. */
export function AssistantBubble({ isError = false, children }: AssistantBubbleProps) {
  return (
    <div className="flex max-w-[90%] items-end gap-2 self-start">
      <AssistantAvatar size="sm" />
      <div
        className={cn(
          CHAT_BUBBLE,
          'min-w-0 rounded-bl-md bg-card dark:border',
          isError && 'bg-destructive/10 text-destructive dark:border-destructive/30',
        )}
      >
        {children}
      </div>
    </div>
  )
}
