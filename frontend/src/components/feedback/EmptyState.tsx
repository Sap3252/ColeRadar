import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  /** Lo que puede hacer el usuario a continuación, por ejemplo un botón para crear. */
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-10 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {action}
    </div>
  )
}
