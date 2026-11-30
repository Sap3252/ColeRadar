import 'leaflet/dist/leaflet.css'
import type { LatLngTuple } from 'leaflet'
import type { ReactNode } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'

const ROSARIO_CENTER: LatLngTuple = [-32.9468, -60.6393]
const DEFAULT_ZOOM = 13
const TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILES_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

interface BaseMapProps {
  /** Para lectores de pantalla, por ejemplo "Mapa de lugares". */
  label: string
  children?: ReactNode
}

/** Mapa de Rosario con OpenStreetMap; cada pantalla le suma sus capas. */
export function BaseMap({ label, children }: BaseMapProps) {
  return (
    // isolate: las capas de Leaflet usan z-index altos y sin esto taparían los modales.
    <MapContainer
      center={ROSARIO_CENTER}
      zoom={DEFAULT_ZOOM}
      className="isolate size-full rounded-xl border"
      aria-label={label}
    >
      <TileLayer url={TILES_URL} attribution={TILES_ATTRIBUTION} />
      {children}
    </MapContainer>
  )
}
