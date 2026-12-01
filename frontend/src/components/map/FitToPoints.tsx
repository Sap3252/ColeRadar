import type { LatLngTuple } from 'leaflet'
import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { MAP_FIT_PADDING, MAP_STREET_ZOOM } from './mapSettings'

interface FitToPointsProps {
  points: LatLngTuple[]
  /** Margen en píxeles alrededor de los puntos; más grande si hay etiquetas que ocupan lugar. */
  padding?: [number, number]
}

/** Encuadra el mapa cada vez que cambian los puntos. Va adentro de un BaseMap. */
export function FitToPoints({ points, padding = MAP_FIT_PADDING }: FitToPointsProps) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) return
    // Sin animación: el encuadre se aplica al instante. Animado, a veces quedaba a mitad de camino
    // (con el mapa alejado y gris) si otra cosa movía el mapa o la pestaña se dibujaba más lento.
    if (points.length === 1) map.setView(points[0], MAP_STREET_ZOOM, { animate: false })
    else map.fitBounds(points, { padding, maxZoom: MAP_STREET_ZOOM, animate: false })
  }, [map, points, padding])

  return null
}
