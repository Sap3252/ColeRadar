import type { Coordinates, LineRouteLeg, RouteStop } from '@coleradar/shared'
import type { LatLngTuple } from 'leaflet'
import { useMemo } from 'react'
import { CircleMarker, Polyline, Popup, Tooltip } from 'react-leaflet'
import { Link } from 'react-router'
import { BaseMap } from '@/components/map/BaseMap'
import { FitToPoints } from '@/components/map/FitToPoints'
import { getStopPath } from '@/routes/paths'

// Chicas, para que se vea la línea del recorrido entre una parada y la siguiente.
const STOP_RADIUS = 3
const HIGHLIGHTED_STOP_RADIUS = 9
const BUS_RADIUS = 9

const toLatLng = ({ lat, lng }: Coordinates): LatLngTuple => [lat, lng]

interface LineRouteMapProps {
  leg: LineRouteLeg
  /** La parada desde la que se llegó: se dibuja más grande y con su nombre. */
  highlightedStopId: string | null
  /** Dónde estaría el próximo colectivo, estimado con los minutos que faltan (ver busEstimate). */
  busLocation: Coordinates | null
}

function StopPopup({ stop }: { stop: RouteStop }) {
  return (
    <Popup>
      <p className="font-medium">{stop.name}</p>
      <Link to={getStopPath(stop.id)}>Ver próximos colectivos</Link>
    </Popup>
  )
}

/** Recorrido de un sentido de la línea con sus paradas; al tocar una se puede ir a sus arribos. */
export function LineRouteMap({ leg, highlightedStopId, busLocation }: LineRouteMapProps) {
  const path = useMemo(() => leg.path.map(toLatLng), [leg])
  const highlightedStop = leg.stops.find(({ id }) => id === highlightedStopId)

  return (
    <BaseMap label="Mapa del recorrido">
      <FitToPoints points={path} />
      <Polyline positions={path} pathOptions={{ className: 'line-route' }} />
      {leg.stops
        .filter(({ id }) => id !== highlightedStopId)
        .map((stop) => (
          <CircleMarker key={stop.id} center={toLatLng(stop.location)} radius={STOP_RADIUS} pathOptions={{ className: 'line-stop' }}>
            <StopPopup stop={stop} />
          </CircleMarker>
        ))}
      {/* Va al final para quedar dibujada por encima de las demás. */}
      {highlightedStop && (
        <CircleMarker
          center={toLatLng(highlightedStop.location)}
          radius={HIGHLIGHTED_STOP_RADIUS}
          pathOptions={{ className: 'line-stop line-stop--highlighted' }}
        >
          <Tooltip permanent direction="top" offset={[0, -HIGHLIGHTED_STOP_RADIUS]}>
            Tu parada
          </Tooltip>
          <StopPopup stop={highlightedStop} />
        </CircleMarker>
      )}
      {busLocation && (
        <CircleMarker center={toLatLng(busLocation)} radius={BUS_RADIUS} pathOptions={{ className: 'bus-estimate' }}>
          <Tooltip permanent direction="top" offset={[0, -BUS_RADIUS]}>
            Colectivo (aprox.)
          </Tooltip>
        </CircleMarker>
      )}
    </BaseMap>
  )
}
