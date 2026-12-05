import { cn } from '@/lib/utils'

// La API municipal da el color de cada línea como nombre ("black", "red"…). Las que no tienen un color
// propio vienen como "cyan" o con nombres especiales ("AERO", "CABIN"): esas usan el azul por defecto.
const LINE_COLOR_CLASSES: Record<string, string> = {
  black: 'bg-line-black text-line-black-foreground',
  red: 'bg-line-red text-white',
  green: 'bg-line-green text-white',
}
const DEFAULT_COLOR_CLASS = 'bg-line-default text-white'

// xs dentro de un texto (las respuestas del asistente), sm en listas, md (número arriba y variante abajo,
// de ancho fijo) en el radar, lg en el panel del próximo colectivo.
const SIZE_CLASSES = {
  xs: { badge: 'items-baseline gap-1 px-1.5 py-px', number: 'text-base', variant: 'text-xs' },
  sm: { badge: 'items-baseline gap-1 px-2 py-0.5', number: 'text-lg', variant: 'text-sm' },
  md: { badge: 'w-19 flex-col items-center px-1.5 py-1', number: 'text-xl', variant: 'text-[0.8125rem]' },
  lg: { badge: 'items-baseline gap-1.5 px-3 py-1.5', number: 'text-4xl', variant: 'text-lg' },
}

// El md tiene ancho fijo (76 px) y a 20 px entran unos 7 caracteres, como "138 139". Los nombres más
// largos ("RONDA CUR-SUR", "ENLACE SANTA LUCIA") van con la letra de la variante y bajan de renglón,
// para no salirse del cartel.
const MD_MAX_LARGE_CHARS = 7
const MD_LONG_NAME_CLASSES = 'text-[0.8125rem] text-center whitespace-normal'

// "145 133 CABIN 9": los primeros grupos que empiezan con un dígito son el número; el resto, la variante.
const NUMBER_AND_VARIANT = /^(\d\S*(?:\s+\d\S*)*)\s+(\D.*)$/

interface LineName {
  number: string
  variant?: string
}

/** "102 ROJO" pasa a "102" y "Rojo". Los nombres sin número ("K", "Linea de la Costa") quedan enteros. */
function splitLineName(name: string): LineName {
  const match = NUMBER_AND_VARIANT.exec(name.trim())
  if (!match) return { number: name }
  const [, number, variant] = match
  return { number, variant: toSentenceCase(variant) }
}

/** La Municipalidad escribe las variantes en mayúsculas ("CABIN 9"); en la app van como "Cabin 9". */
function toSentenceCase(text: string): string {
  if (text !== text.toUpperCase()) return text
  return text.charAt(0) + text.slice(1).toLowerCase()
}

interface LineBadgeProps {
  name: string
  color?: string
  size?: keyof typeof SIZE_CLASSES
  className?: string
}

/** Cartel de la línea con el color con que la identifica la Municipalidad. */
export function LineBadge({ name, color, size = 'sm', className }: LineBadgeProps) {
  const { number, variant } = splitLineName(name)
  const sizeClasses = SIZE_CLASSES[size]
  const numberClasses = size === 'md' && number.length > MD_MAX_LARGE_CHARS ? MD_LONG_NAME_CLASSES : sizeClasses.number

  return (
    <span
      className={cn(
        'inline-flex shrink-0 rounded-sm font-heading leading-tight whitespace-nowrap',
        // Sobre el fondo asfalto (el panel del próximo colectivo) lleva un borde claro: sin él, una línea
        // negra se perdería en el fondo.
        'in-[.bg-asphalt]:ring-1 in-[.bg-asphalt]:ring-white/40',
        (color && LINE_COLOR_CLASSES[color]) ?? DEFAULT_COLOR_CLASS,
        sizeClasses.badge,
        className,
      )}
    >
      <span className={cn('font-bold', numberClasses)}>{number}</span>
      {/* El espacio no se ve (el cartel es flex), pero los lectores de pantalla no pegan número y variante. */}
      {variant && ' '}
      {variant && <span className={cn('font-semibold', sizeClasses.variant)}>{variant}</span>}
    </span>
  )
}
