import { cn } from '@/lib/utils'

interface ArrivalSourceDotProps {
  isRealtime: boolean
}

/**
 * Punto ámbar si el arribo viene en tiempo real y hueco si es programado. Va siempre junto al texto
 * "en tiempo real" o "programado": el color solo no alcanza para distinguirlos.
 */
export function ArrivalSourceDot({ isRealtime }: ArrivalSourceDotProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-block size-2.25 shrink-0 rounded-full',
        isRealtime ? 'bg-signal ring-4 ring-signal/20' : 'border-2 border-input',
      )}
    />
  )
}
