import 'leaflet/dist/leaflet.css'
import type { Place } from '@coleradar/shared'
import type { CircleMarker as LeafletCircleMarker, LatLngTuple } from 'leaflet'
import { Navigation } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { getPlannerPath } from '@/routes/paths'

const ROSARIO_CENTER: LatLngTuple = [-32.9468, -60.6393]
const DEFAULT_ZOOM = 13
const SELECTED_ZOOM = 16
const MARKER_RADIUS = 8
const SELECTED_MARKER_RADIUS = 12
const FIT_PADDING: [number, number] = [32, 32]
const TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILES_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'

interface PlacesMapProps {
  places: Place[]
  selectedPlaceId: string | null
  onSelect: (placeId: string) => void
}

/** Encuadra el mapa para que entren todos los lugares cada vez que cambia el listado (por ejemplo, al filtrar). */
function FitToPlaces({ places }: { places: Place[] }) {
  const map = useMap()

  useEffect(() => {
    if (places.length === 0) return
    const points = places.map(({ lat, lng }): LatLngTuple => [lat, lng])
    map.fitBounds(points, { padding: FIT_PADDING, maxZoom: SELECTED_ZOOM })
  }, [map, places])

  return null
}

interface PlaceMarkerProps {
  place: Place
  isSelected: boolean
  onSelect: (placeId: string) => void
}

function PlaceMarker({ place, isSelected, onSelect }: PlaceMarkerProps) {
  const map = useMap()
  const markerRef = useRef<LeafletCircleMarker>(null)

  // Al elegirlo desde la lista, el mapa va hasta el lugar y muestra su ficha.
  useEffect(() => {
    if (!isSelected) return
    map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), SELECTED_ZOOM))
    markerRef.current?.openPopup()
  }, [isSelected, map, place.lat, place.lng])

  return (
    <CircleMarker
      ref={markerRef}
      center={[place.lat, place.lng]}
      radius={isSelected ? SELECTED_MARKER_RADIUS : MARKER_RADIUS}
      pathOptions={{ className: cn('place-marker', place.featured && 'place-marker--featured') }}
      eventHandlers={{ click: () => onSelect(place.id) }}
    >
      <Popup>
        {/* "!": Leaflet les pone márgenes grandes a los párrafos del popup. */}
        <p className="m-0! font-semibold">{place.name}</p>
        <p className="mt-0.5! mb-2! text-muted-foreground">{place.address}</p>
        <Link to={getPlannerPath(place.id)} className="inline-flex items-center gap-1 font-medium">
          <Navigation className="size-3.5" aria-hidden />
          Cómo llego
        </Link>
      </Popup>
    </CircleMarker>
  )
}

export function PlacesMap({ places, selectedPlaceId, onSelect }: PlacesMapProps) {
  return (
    // isolate: las capas de Leaflet usan z-index altos y sin esto taparían los modales.
    <MapContainer
      center={ROSARIO_CENTER}
      zoom={DEFAULT_ZOOM}
      className="isolate size-full rounded-xl border"
      aria-label="Mapa de lugares"
    >
      <TileLayer url={TILES_URL} attribution={TILES_ATTRIBUTION} />
      <FitToPlaces places={places} />
      {places.map((place) => (
        <PlaceMarker
          key={place.id}
          place={place}
          isSelected={place.id === selectedPlaceId}
          onSelect={onSelect}
        />
      ))}
    </MapContainer>
  )
}
