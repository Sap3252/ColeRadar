import type { Place } from '@coleradar/shared'
import type { CircleMarker as LeafletCircleMarker, LatLngTuple } from 'leaflet'
import { Navigation } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { CircleMarker, Popup, useMap } from 'react-leaflet'
import { Link } from 'react-router'
import { BaseMap } from '@/components/map/BaseMap'
import { MAP_FIT_PADDING, MAP_STREET_ZOOM } from '@/components/map/mapSettings'
import { cn } from '@/lib/utils'
import { getPlannerPath } from '@/routes/paths'

const MARKER_RADIUS = 8
const SELECTED_MARKER_RADIUS = 12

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
    map.fitBounds(points, { padding: MAP_FIT_PADDING, maxZoom: MAP_STREET_ZOOM })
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
    map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), MAP_STREET_ZOOM))
    markerRef.current?.openPopup()
  }, [isSelected, map, place.lat, place.lng])

  const className = cn('place-marker', place.featured && 'place-marker--featured')

  return (
    // Leaflet aplica la clase solo al crear el círculo: con la clase como key, se vuelve a crear si
    // el lugar pasa a ser destacado o deja de serlo.
    <CircleMarker
      key={className}
      ref={markerRef}
      center={[place.lat, place.lng]}
      radius={isSelected ? SELECTED_MARKER_RADIUS : MARKER_RADIUS}
      className={className}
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
    <BaseMap label="Mapa de lugares">
      <FitToPlaces places={places} />
      {places.map((place) => (
        <PlaceMarker
          key={place.id}
          place={place}
          isSelected={place.id === selectedPlaceId}
          onSelect={onSelect}
        />
      ))}
    </BaseMap>
  )
}
