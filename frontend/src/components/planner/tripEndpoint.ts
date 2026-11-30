import type { Coordinates, Place } from '@coleradar/shared'

/** Origen o destino elegido: uno de nuestros lugares, una dirección o la ubicación del usuario. */
export interface TripEndpoint {
  label: string
  location: Coordinates
}

export const placeToEndpoint = ({ name, lat, lng }: Place): TripEndpoint => ({
  label: name,
  location: { lat, lng },
})
