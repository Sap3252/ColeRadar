import { skipToken } from '@reduxjs/toolkit/query'
import { useGetStopArrivalsQuery } from '@/services/transitApi'

/** RNF-11: los arribos se vuelven a pedir cada 30 segundos. */
export const ARRIVALS_REFRESH_MS = 30_000

/**
 * Próximos arribos de una parada, actualizados solos cada 30 segundos mientras la pestaña está a la
 * vista. Sin parada (null), no pide nada.
 */
export function useLiveStopArrivals(stopId: string | null) {
  return useGetStopArrivalsQuery(stopId ?? skipToken, {
    pollingInterval: ARRIVALS_REFRESH_MS,
    skipPollingIfUnfocused: true,
  })
}
