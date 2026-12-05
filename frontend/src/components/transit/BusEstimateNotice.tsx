import { BusFront } from 'lucide-react'
import { SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'
import type { BusEstimate } from './busEstimate'
import { formatApproximateDistance } from './formatDistance'

// No repite el nombre de la línea: va en su pantalla, con el cartel arriba.
function describeBusEstimate(estimate: BusEstimate): string {
  const arrives = estimate.minutes === 0 ? 'está llegando' : `llega en ${estimate.minutes} min`

  switch (estimate.kind) {
    case 'approaching':
      return `El próximo colectivo ${arrives} y viene a ${formatApproximateDistance(estimate.distanceMeters)} de tu parada. En el mapa marcamos dónde estaría, aproximadamente.`
    case 'atTerminal':
      return `El próximo colectivo ${arrives}: todavía no salió de la cabecera.`
    case 'scheduled':
      return `El próximo colectivo ${arrives} según el horario programado: sin seguimiento no podemos estimar dónde está.`
  }
}

/** Qué se sabe del próximo colectivo de esta línea que llega a la parada desde la que se vino. */
export function BusEstimateNotice({ estimate }: { estimate: BusEstimate }) {
  return (
    <p className={cn(SURFACE, 'flex gap-2 px-4 py-3.5 text-sm')} role="status">
      <BusFront className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
      <span>{describeBusEstimate(estimate)}</span>
    </p>
  )
}
