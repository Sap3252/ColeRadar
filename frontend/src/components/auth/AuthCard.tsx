import type { ReactNode } from 'react'
import { SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'
import { AuthBrandPanel } from './AuthBrandPanel'

interface AuthCardProps {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}

/** Ingreso y registro: la marca de un lado (arriba en el celular) y el formulario del otro. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <div className={cn(SURFACE, 'mx-auto grid w-full max-w-sm overflow-hidden md:max-w-3xl md:grid-cols-2')}>
      <AuthBrandPanel />
      <div className="space-y-6 p-6 sm:p-8">
        <header className="space-y-1">
          <h1 className="font-heading text-3xl leading-none font-bold">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
        </header>
        {children}
        <div className="text-center text-sm text-muted-foreground">{footer}</div>
      </div>
    </div>
  )
}
