import type { PlaceCategory } from '@coleradar/shared'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { PLACE_CATEGORY_ICONS } from './placeIcons'

interface PlaceImageProps {
  src: string | undefined
  category: PlaceCategory
  className?: string
}

/**
 * Imagen de un lugar. Es decorativa (el nombre ya está al lado). Si el lugar no tiene, o si la
 * dirección deja de andar (por ejemplo, una imagen externa que se borró), queda el ícono de la
 * categoría: así todas las tarjetas tienen la misma forma y no aparece el ícono de imagen rota.
 * Quien la usa le pasa key={src}, para que una dirección nueva vuelva a intentar.
 */
export function PlaceImage({ src, category, className }: PlaceImageProps) {
  const [hasFailed, setHasFailed] = useState(false)

  if (!src || hasFailed) {
    const Icon = PLACE_CATEGORY_ICONS[category]
    return (
      <div className={cn('flex items-center justify-center bg-asphalt text-signal', className)}>
        <Icon className="h-auto w-1/2 max-w-16" aria-hidden />
      </div>
    )
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setHasFailed(true)}
      className={cn('bg-muted object-cover', className)}
    />
  )
}
