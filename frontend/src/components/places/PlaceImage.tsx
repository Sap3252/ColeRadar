import { useState } from 'react'
import { cn } from '@/lib/utils'

interface PlaceImageProps {
  src: string
  className?: string
}

/**
 * Imagen de un lugar. Es decorativa (el nombre ya está al lado), y si la dirección deja de andar (por
 * ejemplo, una imagen externa que se borró) no se muestra, en vez de quedar el ícono de imagen rota.
 * Quien la usa le pasa key={src}, para que una dirección nueva vuelva a intentar.
 */
export function PlaceImage({ src, className }: PlaceImageProps) {
  const [hasFailed, setHasFailed] = useState(false)
  if (hasFailed) return null

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setHasFailed(true)}
      className={cn('aspect-video w-full rounded-lg border bg-muted object-cover', className)}
    />
  )
}
