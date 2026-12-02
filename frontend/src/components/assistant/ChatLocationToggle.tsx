import { MapPin } from 'lucide-react'
import { locationShared } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { useCurrentLocation } from '@/hooks/useCurrentLocation'

/** Compartir la ubicación es opcional: sirve para "estoy acá" o "cerca mío". */
export function ChatLocationToggle() {
  const dispatch = useAppDispatch()
  const location = useAppSelector((state) => state.chat.location)
  const { locate, isLocating, error } = useCurrentLocation('Podés decirle al asistente una esquina.')

  if (location) {
    return (
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin className="size-3.5" aria-hidden="true" />
        Usando tu ubicación
        <Button variant="link" size="xs" className="h-auto px-1" onClick={() => dispatch(locationShared(null))}>
          Dejar de usarla
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="ghost"
        size="xs"
        disabled={isLocating}
        onClick={() => locate((coordinates) => dispatch(locationShared(coordinates)))}
      >
        <MapPin />
        {isLocating ? 'Buscando tu ubicación…' : 'Usar mi ubicación'}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
