import type { NoticeLocation } from '@coleradar/shared'
import { divIcon } from 'leaflet'
import { TriangleAlert } from 'lucide-react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Marker, Popup } from 'react-leaflet'

const ALERT_ICON_SIZE = 16
/** Diámetro del círculo, en píxeles; el ancla queda en el centro. */
const MARKER_SIZE = 28

// Leaflet no dibuja componentes de React dentro de un marcador: el ícono se arma como HTML, una sola
// vez, porque es igual para todos los avisos. El círculo va en un span propio porque el CSS de Leaflet
// le pone display: block al contenedor del marcador y no se podría centrar el triángulo. Los colores
// salen de .notice-marker__badge (index.css).
const noticeIcon = divIcon({
  className: 'notice-marker',
  html: `<span class="notice-marker__badge">${renderToStaticMarkup(<TriangleAlert size={ALERT_ICON_SIZE} aria-hidden />)}</span>`,
  iconSize: [MARKER_SIZE, MARKER_SIZE],
})

interface NoticeMarkerProps {
  location: NoticeLocation
  /** Qué pasa ahí, por ejemplo el título del aviso. */
  title: string
}

/** Lugar del problema de un aviso (la obra, el corte). Va adentro de un BaseMap. */
export function NoticeMarker({ location, title }: NoticeMarkerProps) {
  return (
    <Marker position={[location.lat, location.lng]} icon={noticeIcon} title={title}>
      <Popup>
        <p className="font-medium">{title}</p>
        <p>{location.address}</p>
      </Popup>
    </Marker>
  )
}
