import { useGetPossibleDetoursQuery } from '@/services/transitApi'
import { ARRIVALS_REFRESH_MS } from './useLiveStopArrivals'

/**
 * Líneas de la parada marcadas como posible desvío (RF-20), al mismo ritmo que los arribos: así una marca
 * nueva o levantada se ve junto con los arribos que afecta.
 */
export function useLivePossibleDetours(stopId: string) {
  return useGetPossibleDetoursQuery(stopId, {
    pollingInterval: ARRIVALS_REFRESH_MS,
    skipPollingIfUnfocused: true,
  })
}
