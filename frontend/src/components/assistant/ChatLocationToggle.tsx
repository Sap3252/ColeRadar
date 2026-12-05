import { MapPin, X } from 'lucide-react'
import { locationShared } from '@/app/chatSlice'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { useCurrentLocation } from '@/hooks/useCurrentLocation'

/** Compartir la ubicación es opcional: sirve para "estoy acá" o "cerca mío". */
export function ChatLocationToggle() {
  const dispatch = useAppDispatch()
  const location = useAppSelector((state) => state.chat.location)
  const { locate, isLocating, error } = useCurrentLocation('Podés decirle al asistente una esquina.')

  // Activa, queda como una etiqueta oscura: así se nota que cada pregunta va con la ubicación.
  if (location) {
    return (
      <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-primary py-1 pr-1 pl-2.5 text-xs font-medium text-primary-foreground">
        <MapPin className="size-3.5" aria-hidden />
        Usando tu ubicación
        <button
          type="button"
          aria-label="Dejar de usar tu ubicación"
          title="Dejar de usarla"
          className="rounded-full p-0.5 hover:bg-primary-foreground/15 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          onClick={() => dispatch(locationShared(null))}
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </p>
    )
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        variant="outline"
        size="xs"
        className="rounded-full"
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
