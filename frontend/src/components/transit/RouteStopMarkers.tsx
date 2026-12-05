import type { LineRouteLeg, RouteStop } from '@coleradar/shared'
import { useState } from 'react'
import { CircleMarker, Popup, useMapEvents } from 'react-leaflet'
import { Link } from 'react-router'
import { getStopPath } from '@/routes/paths'

// Chicas, para que se vea la línea del recorrido entre una parada y la siguiente.
const STOP_RADIUS = 3

/**
 * Desde este zoom se ven unas pocas cuadras y las paradas intermedias se distinguen. Más lejos, con
 * toda la ciudad a la vista, son decenas de puntitos encimados que tapan la línea.
 */
const INTERMEDIATE_STOPS_MIN_ZOOM = 15

export function StopPopup({ stop }: { stop: RouteStop }) {
  return (
    <Popup>
      <p className="font-medium">{stop.name}</p>
      <Link to={getStopPath(stop.id)}>Ver próximos colectivos</Link>
    </Popup>
  )
}

/** Las cabeceras siempre; las paradas intermedias, solo con el mapa acercado. */
function getVisibleStops(stops: RouteStop[], showsIntermediate: boolean): RouteStop[] {
  if (showsIntermediate) return stops
  const terminals = [stops.at(0), stops.at(-1)]
  return terminals.filter((stop): stop is RouteStop => stop !== undefined)
}

interface RouteStopMarkersProps {
  leg: LineRouteLeg
  /** La parada resaltada la dibuja el mapa aparte, más grande. */
  highlightedStopId: string | null
}

/** Paradas del recorrido en el mapa; al tocar una se puede ir a sus arribos. Va adentro de un BaseMap. */
export function RouteStopMarkers({ leg, highlightedStopId }: RouteStopMarkersProps) {
  const map = useMapEvents({ zoomend: () => setZoom(map.getZoom()) })
  const [zoom, setZoom] = useState(() => map.getZoom())
  const visibleStops = getVisibleStops(leg.stops, zoom >= INTERMEDIATE_STOPS_MIN_ZOOM)

  return visibleStops
    .filter(({ id }) => id !== highlightedStopId)
    .map((stop) => (
      <CircleMarker
        key={stop.id}
        center={[stop.location.lat, stop.location.lng]}
        radius={STOP_RADIUS}
        className="line-stop"
      >
        <StopPopup stop={stop} />
      </CircleMarker>
    ))
}
