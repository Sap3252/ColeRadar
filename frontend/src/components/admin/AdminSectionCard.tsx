import { ChevronRight, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ASPHALT_SURFACE, SURFACE } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import type { AdminTotal } from '@/hooks/useAdminTotals'
import { cn } from '@/lib/utils'

export interface TotalUnit {
  one: string
  other: string
}

interface AdminSectionCardProps {
  title: string
  description: string
  path: string
  icon: LucideIcon
  total: AdminTotal
  unit: TotalUnit
  /** Algo que pide atención en la sección, como sugerencias sin revisar. */
  note?: ReactNode
}

function SectionTotal({ total, unit }: { total: AdminTotal; unit: TotalUnit }) {
  if (total.isLoading) return <span aria-hidden className="block h-10 w-28 animate-pulse rounded-md bg-muted" />
  // Si el total no se pudo cargar, la tarjeta igual lleva a la sección: solo se omite el número.
  if (total.value === undefined) return null
  return (
    <p className="flex items-baseline gap-2">
      <span className="font-heading text-4xl leading-none font-bold tabular-nums">{total.value}</span>
      <span className="text-muted-foreground">{total.value === 1 ? unit.one : unit.other}</span>
    </p>
  )
}

/** Entrada a una sección del panel con su total, para ver de un vistazo cómo está cada cosa. */
export function AdminSectionCard({ title, description, path, icon: Icon, total, unit, note }: AdminSectionCardProps) {
  return (
    <Link
      to={path}
      className={cn(
        SURFACE,
        'group flex h-full flex-col gap-4 p-5 transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
      )}
    >
      <div className="flex items-center gap-3">
        <span className={cn(ASPHALT_SURFACE, 'flex size-10 shrink-0 items-center justify-center rounded-lg')}>
          <Icon className="size-5 text-signal" aria-hidden />
        </span>
        <h2 className={SECTION_TITLE}>{title}</h2>
        <ChevronRight
          className="ml-auto size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
          aria-hidden
        />
      </div>
      <SectionTotal total={total} unit={unit} />
      <p className="text-sm text-muted-foreground">{description}</p>
      {note}
    </Link>
  )
}
