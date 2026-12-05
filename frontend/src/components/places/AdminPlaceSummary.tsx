import type { Place } from '@coleradar/shared'
import { FeaturedPlaceBadge } from './FeaturedPlaceBadge'
import { PlaceCategoryBadge } from './PlaceCategoryBadge'
import { PlaceImage } from './PlaceImage'

/** Imagen, nombre, categoría y dirección del lugar, como se ven en los listados del panel. */
export function AdminPlaceSummary({ place }: { place: Place }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <PlaceImage
        key={place.imageUrl}
        src={place.imageUrl}
        category={place.category}
        className="size-14 shrink-0 rounded-lg"
      />
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-1.5">
          <PlaceCategoryBadge category={place.category} />
          {place.featured && <FeaturedPlaceBadge />}
        </p>
        <p className="leading-snug font-semibold">{place.name}</p>
        <p className="text-sm text-muted-foreground">{place.address}</p>
      </div>
    </div>
  )
}
