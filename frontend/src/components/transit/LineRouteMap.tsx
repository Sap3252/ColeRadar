import type { Coordinates, LineRouteLeg, Notice, RouteStop } from '@coleradar/shared'
import { divIcon, type LatLngTuple } from 'leaflet'
import { BusFront } from 'lucide-react'
import { useMemo, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CircleMarker, Marker, Polyline, Popup, Tooltip } from 'react-leaflet'
import { Link } from 'react-router'
import { BaseMap } from '@/components/map/BaseMap'
import { FitToPoints } from '@/components/map/FitToPoints'
import { NoticeMarker } from '@/components/notices/NoticeMarker'
import { getStopPath } from '@/routes/paths'

// Chicas, para que se vea la línea del recorrido entre una parada y la siguiente.
const STOP_RADIUS = 3
const HIGHLIGHTED_STOP_RADIUS = 9
const BUS_ICON_SIZE = 14
/** Más margen que el encuadre común: las etiquetas del colectivo y de la parada ocupan lugar. */
const BUS_FIT_PADDING: [number, number] = [80, 80]

const toLatLng = ({ lat, lng }: Coordinates): LatLngTuple => [lat, lng]

/** El nombre de la línea va dentro del HTML del marcador: se escapa por si trae caracteres especiales. */
const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`)

/**
 * Marcador del colectivo estimado: una etiqueta con el colectivo y el nombre de la línea, y una onda
 * que se expande detrás para indicar que la posición es aproximada. Leaflet no dibuja componentes de
 * React dentro de un marcador, así que el ícono se arma como HTML.
 */
function createBusIcon(lineName: string) {
  const busSvg = renderToStaticMarkup(<BusFront size={BUS_ICON_SIZE} aria-hidden />)
  return divIcon({
    className: 'bus-estimate',
    html: `<span class="bus-estimate__pulse"></span><span class="bus-estimate__label">${busSvg}${escapeHtml(lineName)}</span>`,
    // El tamaño lo da el CSS: el ancla queda en el centro de la etiqueta.
    iconSize: [0, 0],
  })
}

/** Dónde estaría el próximo colectivo, estimado con los minutos que faltan (ver busEstimate). */
export interface EstimatedBus {
  lineName: string
  location: Coordinates
}

interface LineRouteMapProps {
  leg: LineRouteLeg
  /** La parada desde la que se llegó: se dibuja más grande y con su nombre. */
  highlightedStopId: string | null
  bus: EstimatedBus | null
  /** Avisos vigentes de la línea: los que tienen ubicación se marcan donde está el problema. */
  notices: Notice[]
}

/** Tramo entre el colectivo y la parada, con la clave de qué colectivo y qué parada son. */
interface BusFocus {
  key: string
  points: LatLngTuple[]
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
export function LineRouteMap({ leg, highlightedStopId, bus, notices }: LineRouteMapProps) {
  const path = useMemo(() => leg.path.map(toLatLng), [leg])
  const highlightedStop = leg.stops.find(({ id }) => id === highlightedStopId)
  const busLineName = bus?.lineName
  // Se arma de nuevo solo si cambia la línea; cuando el colectivo avanza, se mueve el mismo ícono.
  const busIcon = useMemo(() => (busLineName ? createBusIcon(busLineName) : null), [busLineName])

  // Con un colectivo estimado, el mapa se acerca al tramo entre el colectivo y la parada, que es lo que
  // interesa. Se guarda la primera posición: cuando el colectivo avanza no se vuelve a encuadrar, para
  // no pisar lo que movió el usuario. Si cambia la línea o la parada, se vuelve a acercar.
  const busFocusKey = bus && highlightedStop ? `${bus.lineName}-${highlightedStop.id}` : null
  const [busFocus, setBusFocus] = useState<BusFocus | null>(null)
  if (bus && highlightedStop && busFocusKey && busFocus?.key !== busFocusKey) {
    setBusFocus({ key: busFocusKey, points: [toLatLng(bus.location), toLatLng(highlightedStop.location)] })
  }
  const isFocusingBus = busFocusKey !== null && busFocus?.key === busFocusKey

  return (
    <BaseMap label="Mapa del recorrido">
      {/* Un solo encuadre: el tramo del colectivo si lo hay, y si no, todo el recorrido. */}
      {isFocusingBus ? <FitToPoints points={busFocus.points} padding={BUS_FIT_PADDING} /> : <FitToPoints points={path} />}
      <Polyline positions={path} className="line-route" />
      {leg.stops
        .filter(({ id }) => id !== highlightedStopId)
        .map((stop) => (
          <CircleMarker key={stop.id} center={toLatLng(stop.location)} radius={STOP_RADIUS} className="line-stop">
            <StopPopup stop={stop} />
          </CircleMarker>
        ))}
      {/* Va al final para quedar dibujada por encima de las demás. */}
      {highlightedStop && (
        <CircleMarker
          center={toLatLng(highlightedStop.location)}
          radius={HIGHLIGHTED_STOP_RADIUS}
          className="line-stop line-stop--highlighted"
        >
          <Tooltip permanent direction="top" offset={[0, -HIGHLIGHTED_STOP_RADIUS]}>
            Tu parada
          </Tooltip>
          <StopPopup stop={highlightedStop} />
        </CircleMarker>
      )}
      {notices.map(
        ({ id, title, location }) => location && <NoticeMarker key={id} location={location} title={title} />,
      )}
      {bus && busIcon && (
        <Marker position={toLatLng(bus.location)} icon={busIcon} title={`Posición aproximada del ${bus.lineName}`} />
      )}
    </BaseMap>
  )
}
