import { useMemo } from 'react'
import { LineBadge } from '@/components/transit/LineBadge'
import { useListLinesQuery } from '@/services/transitApi'
import { splitLineMentions } from './lineMentions'

/**
 * Respuesta del asistente con cada línea que nombra en su cartel de color, como en el resto de la app.
 * Mientras no llegan las líneas (o si no cargan), el texto se muestra tal cual.
 */
export function AssistantAnswer({ text }: { text: string }) {
  const { data: lines } = useListLinesQuery()
  const segments = useMemo(() => splitLineMentions(text, lines ?? []), [text, lines])

  return segments.map((segment, index) =>
    typeof segment === 'string' ? (
      segment
    ) : (
      <LineBadge key={index} name={segment.name} color={segment.color} size="xs" />
    ),
  )
}
