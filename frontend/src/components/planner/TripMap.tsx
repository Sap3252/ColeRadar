import type { Coordinates, TripOption, TripPoint } from '@coleradar/shared'
import type { LatLngTuple } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { CircleMarker, Polyline, Tooltip, useMap } from 'react-leaflet'
import { BaseMap } from '@/components/map/BaseMap'
import { MAP_FIT_PADDING, MAP_STREET_ZOOM } from '@/components/map/mapSettings'
import type { TripEndpoint } from './tripEndpoint'

const ENDPOINT_RADIUS = 9
const STOP_RADIUS = 6

interface TripMapProps {
  origin: TripEndpoint | null
  destination: TripEndpoint | null
  /** El viaje elegido; sin él se muestran solo el origen y el destino. */
  trip: TripOption | null
}

const toLatLng = ({ lat, lng }: Coordinates): LatLngTuple => [lat, lng]

/** Encuadra el mapa cada vez que cambian los puntos: el viaje elegido o, si no hay, origen y destino. */
function FitToPoints({ points }: { points: LatLngTuple[] }) {
  const map = useMap()

  useEffect(() => {
    if (points.length === 0) return
    if (points.length === 1) map.setView(points[0], MAP_STREET_ZOOM)
    else map.fitBounds(points, { padding: MAP_FIT_PADDING, maxZoom: MAP_STREET_ZOOM })
  }, [map, points])

  return null
}

function StopMarker({ stop, action }: { stop: TripPoint; action: string }) {
  return (
    <CircleMarker center={toLatLng(stop.location)} radius={STOP_RADIUS} pathOptions={{ className: 'trip-stop' }}>
      <Tooltip>
        {action} en {stop.name}
        {stop.stopId && ` (parada ${stop.stopId})`}
      </Tooltip>
    </CircleMarker>
  )
}

export function TripMap({ origin, destination, trip }: TripMapProps) {
  const points = useMemo(() => {
    if (trip) return trip.legs.flatMap(({ path }) => path.map(toLatLng))
    return [origin, destination].flatMap((endpoint) => (endpoint ? [toLatLng(endpoint.location)] : []))
  }, [origin, destination, trip])

  const busLegs = trip?.legs.filter(({ mode }) => mode === 'bus') ?? []

  return (
    <BaseMap label="Mapa del viaje">
      <FitToPoints points={points} />
      {trip?.legs.map((leg, index) => (
        <Polyline
          key={index}
          positions={leg.path.map(toLatLng)}
          pathOptions={{ className: `trip-leg trip-leg--${leg.mode}` }}
        />
      ))}
      {busLegs.map((leg, index) => (
        <StopMarker key={`board-${index}`} stop={leg.from} action={`Subí al ${leg.line?.name ?? 'colectivo'}`} />
      ))}
      {busLegs.map((leg, index) => (
        <StopMarker key={`alight-${index}`} stop={leg.to} action="Bajate" />
      ))}
      {origin && (
        <CircleMarker
          center={toLatLng(origin.location)}
          radius={ENDPOINT_RADIUS}
          pathOptions={{ className: 'trip-endpoint trip-endpoint--origin' }}
        >
          <Tooltip>Salís de {origin.label}</Tooltip>
        </CircleMarker>
      )}
      {destination && (
        <CircleMarker
          center={toLatLng(destination.location)}
          radius={ENDPOINT_RADIUS}
          pathOptions={{ className: 'trip-endpoint trip-endpoint--destination' }}
        >
          <Tooltip>Llegás a {destination.label}</Tooltip>
        </CircleMarker>
      )}
    </BaseMap>
  )
}
