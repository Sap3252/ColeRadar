import { cn } from '@/lib/utils'

// Los mismos colores que en el mapa: la salida oscura, las paradas blancas con borde azul y la llegada roja.
const KIND_CLASSES = {
  origin: 'bg-primary ring-primary',
  stop: 'bg-card ring-line-default',
  destination: 'bg-line-red ring-line-red',
}

export type TripPointKind = keyof typeof KIND_CLASSES

interface TripPointDotProps {
  kind: TripPointKind
  className?: string
}

/** Punto de salida, de parada o de llegada del viaje. */
export function TripPointDot({ kind, className }: TripPointDotProps) {
  return (
    <span
      aria-hidden
      className={cn('inline-block size-4 shrink-0 rounded-full border-3 border-card ring-2', KIND_CLASSES[kind], className)}
    />
  )
}
