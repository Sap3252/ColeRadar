import { BusFront } from 'lucide-react'
import { SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'
import type { BusEstimate } from './busEstimate'
import { formatApproximateDistance } from './formatDistance'

function describeBusEstimate(estimate: BusEstimate, lineName: string): string {
  const arrives = estimate.minutes === 0 ? 'está llegando' : `llega en ${estimate.minutes} min`

  switch (estimate.kind) {
    case 'approaching':
      return `El próximo ${lineName} ${arrives} y viene a ${formatApproximateDistance(estimate.distanceMeters)} de tu parada. En el mapa marcamos dónde estaría, aproximadamente.`
    case 'atTerminal':
      return `El próximo ${lineName} ${arrives}: todavía no salió de la cabecera.`
    case 'scheduled':
      return `El próximo ${lineName} ${arrives} según el horario programado: sin seguimiento no podemos estimar dónde está.`
  }
}

/** Qué se sabe del próximo colectivo de esta línea que llega a la parada desde la que se vino. */
export function BusEstimateNotice({ estimate, lineName }: { estimate: BusEstimate; lineName: string }) {
  return (
    <p className={cn(SURFACE, 'flex gap-2 p-3 text-sm')} role="status">
      <BusFront className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>{describeBusEstimate(estimate, lineName)}</span>
    </p>
  )
}
