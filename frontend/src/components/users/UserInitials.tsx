import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'

const MAX_INITIALS = 2

/** "Ana María Pérez" → "AM". */
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, MAX_INITIALS)
    .map((word) => word.charAt(0).toUpperCase())
    .join('')

/** Iniciales del usuario en un círculo, para reconocer cada fila del listado de un vistazo. */
export function UserInitials({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        ASPHALT_SURFACE,
        'flex size-10 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold text-signal',
      )}
    >
      {getInitials(name)}
    </span>
  )
}
