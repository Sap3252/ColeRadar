import type { Coordinates, LineRouteLeg } from '@coleradar/shared'
import type { LatLngTuple } from 'leaflet'
import { useMemo } from 'react'
import { CircleMarker, Polyline, Popup } from 'react-leaflet'
import { Link } from 'react-router'
import { BaseMap } from '@/components/map/BaseMap'
import { FitToPoints } from '@/components/map/FitToPoints'
import { getStopPath } from '@/routes/paths'

const STOP_RADIUS = 5

const toLatLng = ({ lat, lng }: Coordinates): LatLngTuple => [lat, lng]

/** Recorrido de un sentido de la línea con sus paradas; al tocar una se puede ir a sus arribos. */
export function LineRouteMap({ leg }: { leg: LineRouteLeg }) {
  const path = useMemo(() => leg.path.map(toLatLng), [leg])

  return (
    <BaseMap label="Mapa del recorrido">
      <FitToPoints points={path} />
      <Polyline positions={path} pathOptions={{ className: 'line-route' }} />
      {leg.stops.map((stop) => (
        <CircleMarker key={stop.id} center={toLatLng(stop.location)} radius={STOP_RADIUS} pathOptions={{ className: 'line-stop' }}>
          <Popup>
            <p className="font-medium">{stop.name}</p>
            <Link to={getStopPath(stop.id)}>Ver próximos colectivos</Link>
          </Popup>
        </CircleMarker>
      ))}
    </BaseMap>
  )
}
