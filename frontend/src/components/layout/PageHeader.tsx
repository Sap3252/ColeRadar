import type { ReactNode } from 'react'
import { PAGE_TITLE } from './typography'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** Botones de la página, por ejemplo "Nuevo lugar". En pantallas chicas van debajo del título. */
  actions?: ReactNode
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <h1 className={PAGE_TITLE}>{title}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 gap-2">{actions}</div>}
    </header>
  )
}
