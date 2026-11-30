import { useEffect } from 'react'

/**
 * Si la página actual quedó fuera del listado (se dio de baja el único elemento de la última
 * página, cambió un filtro o se entró por URL a una página que no existe), pasa a la última
 * página con datos en lugar de mostrar una lista vacía.
 */
export function useKeepPageInRange(page: number, totalPages: number, setPage: (page: number) => void) {
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages)
  }, [page, totalPages, setPage])
}
