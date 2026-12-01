import type { Line } from '@coleradar/shared'
import { useMemo } from 'react'
import { useListLinesQuery } from '@/services/transitApi'

/**
 * Las paradas y los arribos traen solo el nombre de cada línea: con el listado de líneas (que queda en
 * caché) se obtienen su color y su id.
 */
export function useLineByName(): Map<string, Line> {
  const { data: lines } = useListLinesQuery()
  return useMemo(() => new Map(lines?.map((line) => [line.name, line])), [lines])
}
