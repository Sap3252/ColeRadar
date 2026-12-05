import { BusFront, MessageCircle, type LucideIcon } from 'lucide-react'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { cn } from '@/lib/utils'

interface Benefit {
  Icon: LucideIcon
  text: string
}

// Lo único que pide cuenta: el resto de ColeRadar se usa sin registrarse.
const BENEFITS: Benefit[] = [
  { Icon: MessageCircle, text: 'Preguntale al asistente qué colectivo te conviene.' },
  { Icon: BusFront, text: 'Avisá si pasó el colectivo y ayudá a los que esperan.' },
]

const RADAR_RING = 'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-asphalt-foreground/10'

/** Anillos de radar con un colectivo en el centro, de adorno en la esquina del panel. */
function RadarDecoration() {
  return (
    <div aria-hidden className="pointer-events-none absolute right-10 bottom-10">
      <span className={cn(RADAR_RING, 'size-28')} />
      <span className={cn(RADAR_RING, 'size-52')} />
      <span className={cn(RADAR_RING, 'size-76')} />
      <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal motion-safe:animate-ping" />
      <span className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal" />
    </div>
  )
}

/** Mitad oscura de ingreso y registro: la marca y lo que suma tener cuenta. */
export function AuthBrandPanel() {
  return (
    <div className={cn(ASPHALT_SURFACE, 'relative overflow-hidden p-6 sm:p-8')}>
      <RadarDecoration />
      {/* En el celular el panel queda arriba del formulario: se acorta (sin el logo, que ya está en el
          encabezado, ni la lista) para no empujarlo hacia abajo. */}
      <div className="relative space-y-6">
        <p className="hidden items-center gap-2 font-heading text-2xl font-extrabold md:flex">
          <BusFront className="size-6 text-signal" aria-hidden />
          ColeRadar
        </p>
        <p className="font-heading text-3xl leading-tight font-bold text-balance md:text-4xl">
          Viajá sabiendo cuánto falta.
        </p>
        <ul className="hidden space-y-3 md:block">
          {BENEFITS.map(({ Icon, text }) => (
            <li key={text} className="flex gap-3 text-asphalt-foreground/85">
              <Icon className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden />
              {text}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
