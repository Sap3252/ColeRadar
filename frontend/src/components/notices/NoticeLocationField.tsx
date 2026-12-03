import type { NoticeLocation } from '@coleradar/shared'
import { lazy, Suspense } from 'react'
import type { FieldError as FormFieldError } from 'react-hook-form'
import { LocationSearch } from '@/components/planner/LocationSearch'
import type { TripEndpoint } from '@/components/planner/tripEndpoint'
import { Field, FieldDescription, FieldError } from '@/components/ui/field'

// El mapa (Leaflet) se baja recién cuando hay un punto para mostrar.
const NoticeLocationMap = lazy(() =>
  import('./NoticeLocationMap').then((module) => ({ default: module.NoticeLocationMap })),
)

const DEFAULT_HELP = 'Se marca en el mapa de cada línea afectada. Dejalo vacío si afecta a toda la línea, como un paro.'

// El buscador de direcciones es el de "Cómo llego", que trabaja con TripEndpoint.
const toEndpoint = ({ address, lat, lng }: NoticeLocation): TripEndpoint => ({ label: address, location: { lat, lng } })
const toNoticeLocation = ({ label, location }: TripEndpoint): NoticeLocation => ({ address: label, ...location })

interface NoticeLocationFieldProps {
  value: NoticeLocation | null
  onChange: (location: NoticeLocation | null) => void
  /** Lugar que nombra el desvío del Ente ("Santiago 700"): el formulario ya lo buscó y el admin lo confirma. */
  placeHint?: string
  error?: FormFieldError
}

/** Dónde está el problema del aviso: se elige con el buscador de direcciones y se ve en un mapa chico. */
export function NoticeLocationField({ value, onChange, placeHint, error }: NoticeLocationFieldProps) {
  const getHelp = () => {
    if (!placeHint) return DEFAULT_HELP
    if (value) return `El Ente lo ubica en "${placeHint}": revisá en el mapa que el punto sea el correcto.`
    return `El Ente lo ubica en "${placeHint}": elegí el punto entre las sugerencias o dejalo vacío.`
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <LocationSearch
        label="Dónde está el problema (opcional)"
        placeholder="Calle y altura, o una esquina"
        value={value && toEndpoint(value)}
        onChange={(endpoint) => onChange(endpoint && toNoticeLocation(endpoint))}
        // Si el buscador no encontró el lugar del Ente, queda escrito para corregirlo a mano.
        initialText={value ? '' : placeHint}
      />
      <FieldDescription>{getHelp()}</FieldDescription>
      {value && (
        <div className="h-48">
          <Suspense fallback={<div className="size-full animate-pulse rounded-xl bg-muted" />}>
            <NoticeLocationMap location={value} />
          </Suspense>
        </div>
      )}
      <FieldError errors={[error]} />
    </Field>
  )
}
