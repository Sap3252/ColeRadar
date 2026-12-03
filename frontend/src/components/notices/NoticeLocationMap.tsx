import type { NoticeLocation } from '@coleradar/shared'
import type { LatLngTuple } from 'leaflet'
import { useMemo } from 'react'
import { BaseMap } from '@/components/map/BaseMap'
import { FitToPoints } from '@/components/map/FitToPoints'
import { NoticeMarker } from './NoticeMarker'

interface NoticeLocationMapProps {
  location: NoticeLocation
}

/** Vista previa en el formulario: el admin confirma que el buscador ubicó bien el problema. */
export function NoticeLocationMap({ location }: NoticeLocationMapProps) {
  // Memo: FitToPoints vuelve a encuadrar cada vez que recibe otro arreglo.
  const points = useMemo<LatLngTuple[]>(() => [[location.lat, location.lng]], [location])

  return (
    <BaseMap label="Ubicación del aviso">
      <FitToPoints points={points} />
      <NoticeMarker location={location} title="Lugar del aviso" />
    </BaseMap>
  )
}
