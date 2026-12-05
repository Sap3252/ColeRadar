import type { Line } from '@coleradar/shared'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { getLinePath } from '@/routes/paths'

interface LineRouteLinkProps {
  /** La línea del listado; si no figura (la Municipalidad la nombra distinto), no lleva a ningún lado. */
  line?: Line
  stopId: string
  label: string
  className: string
  children: ReactNode
}

/** Lleva al recorrido de la línea, en el sentido que pasa por esta parada. */
export function LineRouteLink({ line, stopId, label, className, children }: LineRouteLinkProps) {
  if (!line) return <div className={className}>{children}</div>

  return (
    <Link to={getLinePath(line.id, stopId)} aria-label={label} className={className}>
      {children}
    </Link>
  )
}
