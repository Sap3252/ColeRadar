import { Bot } from 'lucide-react'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'

const SIZE_CLASSES = {
  sm: 'size-7 [&>svg]:size-4',
  md: 'size-9 [&>svg]:size-5',
  lg: 'size-14 [&>svg]:size-7',
}

interface AssistantAvatarProps {
  size?: keyof typeof SIZE_CLASSES
  className?: string
}

/** El asistente: el robot en ámbar sobre asfalto, como el botón que lo abre. */
export function AssistantAvatar({ size = 'md', className }: AssistantAvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        ASPHALT_SURFACE,
        'flex shrink-0 items-center justify-center rounded-full text-signal',
        SIZE_CLASSES[size],
        className,
      )}
    >
      <Bot />
    </span>
  )
}
