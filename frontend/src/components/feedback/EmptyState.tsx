import type { ReactNode } from 'react'
import { SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  title: string
  description?: string
  /** Lo que puede hacer el usuario a continuación, por ejemplo un botón para crear. */
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className={cn(SURFACE, 'flex flex-col items-center gap-3 px-6 py-10 text-center')}>
      <p className="font-heading text-2xl leading-tight font-bold">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}
