/**
 * Punto entre datos de una misma línea ("nombre · email"). En pantallas angostas cada dato va en su propio
 * renglón (ver DOT_SEPARATED_LINE) y el punto no se muestra, para que no quede colgando al final de uno.
 */
export function DotSeparator() {
  return (
    <span aria-hidden className="hidden sm:inline">
      ·
    </span>
  )
}

/** Clases de la línea que separa sus datos con DotSeparator: en columna en celular y en fila desde sm. */
export const DOT_SEPARATED_LINE = 'flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-2'
