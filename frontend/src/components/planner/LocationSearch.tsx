import { MIN_GEOCODE_LENGTH } from '@coleradar/shared'
import { MapPin } from 'lucide-react'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { LocationSuggestions } from './LocationSuggestions'
import type { TripEndpoint } from './tripEndpoint'

const SEARCH_DELAY_MS = 300

interface LocationSearchProps {
  label: string
  placeholder: string
  value: TripEndpoint | null
  onChange: (endpoint: TripEndpoint | null) => void
  /** Otras formas de elegir el punto, como "Usar mi ubicación". */
  children?: ReactNode
}

/** Elige un origen o destino buscando entre nuestros lugares y las direcciones de Rosario. */
export function LocationSearch({ label, placeholder, value, onChange, children }: LocationSearchProps) {
  const inputId = useId()
  const [text, setText] = useState('')
  const searchText = useDebouncedValue(text.trim(), SEARCH_DELAY_MS)

  if (value) {
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex items-center gap-2 rounded-lg border px-3 py-2">
          <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span className="flex-1 text-sm">{value.label}</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setText('')
              onChange(null)
            }}
          >
            Cambiar
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-1.5">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
      />
      {children}
      {searchText.length >= MIN_GEOCODE_LENGTH && (
        <LocationSuggestions searchText={searchText} onSelect={onChange} />
      )}
    </div>
  )
}
