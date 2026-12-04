import type { Place } from '@coleradar/shared'
import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PlaceImage } from './PlaceImage'

/** Imagen, nombre, categoría y dirección del lugar, como se ven en los listados del panel. */
export function AdminPlaceSummary({ place }: { place: Place }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      {place.imageUrl && (
        <PlaceImage key={place.imageUrl} src={place.imageUrl} className="aspect-square size-12 shrink-0 rounded-md" />
      )}
      <div className="min-w-0 space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <span className="truncate">{place.name}</span>
          {place.featured && <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" aria-label="Destacado" />}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">{PLACE_CATEGORY_LABELS[place.category]}</Badge>
          {place.address}
        </p>
      </div>
    </div>
  )
}
