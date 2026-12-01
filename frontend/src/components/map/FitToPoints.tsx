import type { LatLngTuple } from 'leaflet'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { MAP_FIT_PADDING, MAP_STREET_ZOOM } from './mapSettings'

/** Encuadra el mapa cada vez que cambian los puntos. Va adentro de un BaseMap. */
export function FitToPoints({ points }: { points: LatLngTuple[] }) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) map.setView(points[0], MAP_STREET_ZOOM)
    else map.fitBounds(points, { padding: MAP_FIT_PADDING, maxZoom: MAP_STREET_ZOOM })
  }, [map, points])

  return null
}
