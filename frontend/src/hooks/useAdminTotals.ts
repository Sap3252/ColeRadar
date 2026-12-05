import { useListNoticeSuggestionsQuery } from '@/services/noticeSuggestionsApi'
import { useListNoticesQuery } from '@/services/noticesApi'
import { useListPlacesQuery } from '@/services/placesApi'
import { useListSessionsQuery } from '@/services/sessionsApi'
import { useListUsersQuery } from '@/services/usersApi'

export interface AdminTotal {
  /** undefined mientras carga o si el pedido falló: en ese caso el panel no muestra el número. */
  value: number | undefined
  isLoading: boolean
}

// Con una sola fila por página, cada listado trae poco más que el total, que es lo único que se muestra.
const TOTAL_ONLY = { page: 1, limit: 1 } as const

const toTotal = ({ data, isLoading }: { data?: { total: number }; isLoading: boolean }): AdminTotal => ({
  value: data?.total,
  isLoading,
})

/** Los totales de cada sección del panel de administración. */
export function useAdminTotals() {
  const currentNotices = useListNoticesQuery({ ...TOTAL_ONLY, current: true })
  const places = useListPlacesQuery(TOTAL_ONLY)
  const users = useListUsersQuery(TOTAL_ONLY)
  const openSessions = useListSessionsQuery(TOTAL_ONLY)
  const suggestions = useListNoticeSuggestionsQuery()

  return {
    currentNotices: toTotal(currentNotices),
    places: toTotal(places),
    users: toTotal(users),
    openSessions: toTotal(openSessions),
    pendingSuggestions: suggestions.data?.length ?? 0,
  }
}
