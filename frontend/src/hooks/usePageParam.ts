import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

// En español, como el resto de las URLs que ve el usuario: /admin/avisos?pagina=2
const PAGE_PARAM = 'pagina'
const FIRST_PAGE = 1

/**
 * Página actual guardada en la URL: sobrevive a recargar, a volver atrás y se puede compartir.
 * Un valor inválido (?pagina=abc o ?pagina=0) cuenta como la primera página.
 */
export function usePageParam(): [number, (page: number) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedPage = Number(searchParams.get(PAGE_PARAM))
  const page = Number.isInteger(requestedPage) && requestedPage >= FIRST_PAGE ? requestedPage : FIRST_PAGE

  const setPage = useCallback(
    (nextPage: number) => {
      setSearchParams((current) => {
        const params = new URLSearchParams(current)
        // La primera página no se escribe, para que la URL quede limpia.
        if (nextPage <= FIRST_PAGE) params.delete(PAGE_PARAM)
        else params.set(PAGE_PARAM, String(nextPage))
        return params
      })
    },
    [setSearchParams],
  )

  return [page, setPage]
}
