import type { PossibleDetour } from '@coleradar/shared'
import { TriangleAlert } from 'lucide-react'
import { LineBadge } from './LineBadge'

const timeFormatter = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

interface DetouredLineItemProps {
  detour: PossibleDetour
  color?: string
}

/**
 * Línea marcada como posible desvío en esta parada (RF-20): se muestra deshabilitada y sin sus arribos,
 * porque varios usuarios avisaron que no pasó aunque la Municipalidad la daba llegando.
 */
export function DetouredLineItem({ detour, color }: DetouredLineItemProps) {
  return (
    <li className="flex items-center gap-3 bg-muted/40 p-4">
      <LineBadge name={detour.line} color={color} className="opacity-60" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="flex items-center gap-1.5 font-medium">
          <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden />
          Posible desvío
        </p>
        <p className="text-sm text-muted-foreground">
          Varios usuarios avisaron que no pasó por esta parada. Ocultamos sus arribos hasta las{' '}
          {timeFormatter.format(new Date(detour.until))}.
        </p>
      </div>
    </li>
  )
}
