import { Landmark, MapPin } from 'lucide-react'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { cn } from '@/lib/utils'
import { useListPlacesQuery } from '@/services/placesApi'
import { useGeocodeQuery } from '@/services/plannerApi'
import { placeToEndpoint, type TripEndpoint } from './tripEndpoint'

// Los lugares cargados van primero: son los destinos que más se buscan.
const MAX_PLACE_SUGGESTIONS = 3

interface Suggestion {
  key: string
  endpoint: TripEndpoint
  detail?: string
  isPlace: boolean
}

interface LocationSuggestionsProps {
  searchText: string
  onSelect: (endpoint: TripEndpoint) => void
}

export function LocationSuggestions({ searchText, onSelect }: LocationSuggestionsProps) {
  const places = useListPlacesQuery({ search: searchText, limit: MAX_PLACE_SUGGESTIONS })
  const addresses = useGeocodeQuery(searchText)

  const suggestions: Suggestion[] = [
    ...(places.data?.data ?? []).map((place) => ({
      key: `place-${place.id}`,
      endpoint: placeToEndpoint(place),
      detail: place.address,
      isPlace: true,
    })),
    ...(addresses.data ?? []).map(({ name, location }) => ({
      key: `address-${name}`,
      endpoint: { label: name, location },
      isPlace: false,
    })),
  ]
  const isSearching = places.isFetching || addresses.isFetching

  if (suggestions.length === 0) {
    if (isSearching) return <LoadingIndicator message="Buscando…" />
    // Si falla la Municipalidad igual se muestran nuestros lugares; acá no hubo ninguno.
    const message = addresses.isError
      ? 'El buscador de direcciones de la Municipalidad no responde. Probá de nuevo en un rato.'
      : 'No encontramos ese lugar. Probá con calle y altura («Córdoba 1500») o una esquina («Pellegrini y Moreno»).'
    return <p className="text-sm text-muted-foreground">{message}</p>
  }

  return (
    <ul
      aria-label="Sugerencias"
      className={cn('divide-y rounded-lg border bg-card transition-opacity', isSearching && 'opacity-60')}
    >
      {suggestions.map(({ key, endpoint, detail, isPlace }) => {
        const Icon = isPlace ? Landmark : MapPin
        return (
          <li key={key}>
            <button
              type="button"
              onClick={() => onSelect(endpoint)}
              className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span>
                <span className="block font-medium">{endpoint.label}</span>
                {detail && <span className="block text-muted-foreground">{detail}</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
