import type { PossibleDetour } from '@coleradar/shared'
import { TriangleAlert } from 'lucide-react'
import { formatTime } from '@/components/planner/tripFormat'
import { cn } from '@/lib/utils'
import { LineBadge } from './LineBadge'
import { RADAR_GRID, RADAR_ROW } from './radarLayout'

interface DetouredLineItemProps {
  detour: PossibleDetour
  color?: string
}

/**
 * Línea marcada como posible desvío en esta parada (RF-20): se muestra deshabilitada y sin sus arribos,
 * porque varios usuarios avisaron que no pasó aunque la Municipalidad la daba llegando. Va en el radar,
 * con el texto en el lugar del riel.
 */
export function DetouredLineItem({ detour, color }: DetouredLineItemProps) {
  return (
    <li className={cn(RADAR_GRID, RADAR_ROW, 'items-center bg-muted/40')}>
      <LineBadge name={detour.line} color={color} size="md" className="opacity-60" />
      <div className="col-span-2 min-w-0 space-y-0.5">
        <p className="flex items-center gap-1.5 font-semibold">
          <TriangleAlert className="size-4 shrink-0 text-destructive" aria-hidden />
          Posible desvío
        </p>
        <p className="text-sm text-muted-foreground">
          Varios usuarios avisaron que no pasó por esta parada. Ocultamos sus arribos hasta las{' '}
          {formatTime(detour.until)}.
        </p>
      </div>
    </li>
  )
}
