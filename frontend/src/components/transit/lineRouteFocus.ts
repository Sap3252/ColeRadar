import type { Arrival, LineRoute, LineRouteLeg, RouteDirection, RouteStop } from '@coleradar/shared'
import { estimateBusPosition, type BusEstimate } from './busEstimate'
import type { EstimatedBus } from './LineRouteMap'

interface LineRouteFocusInput {
  route: LineRoute
  /** La parada desde la que se llegó (?parada=), o null. */
  fromStopId: string | null
  /** El sentido que eligió el usuario, o null si todavía no eligió. */
  chosenDirection: RouteDirection | null
  /** Los arribos de la parada de origen, si ya llegaron. */
  fromStopArrivals: Arrival[] | undefined
}

export interface LineRouteFocus {
  /** El sentido que se muestra; undefined solo si la línea no tiene recorridos. */
  leg: LineRouteLeg | undefined
  highlightedStop: RouteStop | undefined
  busEstimate: BusEstimate | null
  /** Para el mapa: solo cuando hay una posición estimada que dibujar. */
  bus: EstimatedBus | null
}

/**
 * Qué mostrar en la ficha de la línea: el sentido (el elegido, o el que pasa por la parada de origen,
 * o la ida), la parada a resaltar y dónde viene el próximo colectivo. No depende de React: recibe datos
 * y devuelve datos.
 */
export function getLineRouteFocus({
  route,
  fromStopId,
  chosenDirection,
  fromStopArrivals,
}: LineRouteFocusInput): LineRouteFocus {
  const legWithFromStop = route.legs.find(({ stops }) => stops.some((stop) => stop.id === fromStopId))
  const direction = chosenDirection ?? legWithFromStop?.direction ?? 'outbound'
  // Si la línea tiene un solo recorrido (por ejemplo, circular), se muestra ese.
  const leg = route.legs.find((candidate) => candidate.direction === direction) ?? route.legs[0]
  const highlightedStop = leg?.stops.find((stop) => stop.id === fromStopId)

  // Solo en el sentido que pasa por la parada de origen tiene sentido ubicar al colectivo.
  const nextArrival = fromStopArrivals?.find((arrival) => arrival.line === route.line.name)
  const busEstimate = leg && highlightedStop && nextArrival ? estimateBusPosition(nextArrival, leg, highlightedStop) : null
  const bus = busEstimate?.kind === 'approaching' ? { lineName: route.line.name, location: busEstimate.location } : null

  return { leg, highlightedStop, busEstimate, bus }
}
