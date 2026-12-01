import { cn } from '@/lib/utils'

// La API municipal da el color de cada línea como nombre ("black", "red"…). Las que no tienen un color
// propio vienen como "cyan" o con nombres especiales ("AERO", "CABIN"): esas usan el color de la app.
const LINE_COLOR_CLASSES: Record<string, string> = {
  black: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900',
  red: 'bg-red-600 text-white',
  green: 'bg-green-600 text-white',
}
const DEFAULT_COLOR_CLASS = 'bg-primary text-primary-foreground'

interface LineBadgeProps {
  name: string
  color?: string
  className?: string
}

/** Nombre de la línea con el color con que la identifica la Municipalidad. */
export function LineBadge({ name, color, className }: LineBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        (color && LINE_COLOR_CLASSES[color]) ?? DEFAULT_COLOR_CLASS,
        className,
      )}
    >
      {name}
    </span>
  )
}
