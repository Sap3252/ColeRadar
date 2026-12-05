import type { Place } from '@coleradar/shared'
import { MapPin, Navigation } from 'lucide-react'
import { Link } from 'react-router'
import { SURFACE } from '@/components/layout/surfaces'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getPlannerPath } from '@/routes/paths'
import { FeaturedPlaceBadge } from './FeaturedPlaceBadge'
import { PlaceCategoryBadge } from './PlaceCategoryBadge'
import { PlaceImage } from './PlaceImage'

interface PlaceCardProps {
  place: Place
  isSelected: boolean
  onShowOnMap: (placeId: string) => void
}

/** Tarjeta de un lugar con la imagen de portada y el nombre sobre ella. */
export function PlaceCard({ place, isSelected, onShowOnMap }: PlaceCardProps) {
  return (
    <article className={cn(SURFACE, 'overflow-hidden', isSelected && 'ring-2 ring-primary')}>
      <div className="relative aspect-video sm:aspect-5/2">
        {/* Sin foto, el ícono va arriba, entre las etiquetas y el nombre, para no taparlo si ocupa dos renglones. */}
        <PlaceImage
          key={place.imageUrl}
          src={place.imageUrl}
          category={place.category}
          className="size-full items-start pt-12 [&>svg]:max-w-12"
        />
        {/* El degradé oscurece el pie de la foto para que el nombre en blanco se lea sobre cualquier imagen. */}
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-asphalt/90 via-asphalt/25 via-45% to-transparent" />
        <div className="absolute inset-x-0 top-0 flex flex-wrap items-start justify-between gap-2 p-3">
          <PlaceCategoryBadge category={place.category} className="bg-card text-card-foreground" />
          {place.featured && <FeaturedPlaceBadge />}
        </div>
        <h2 className="absolute inset-x-0 bottom-0 p-4 font-heading text-2xl leading-tight font-bold text-balance text-asphalt-foreground">
          {place.name}
        </h2>
      </div>
      <div className="space-y-3 p-4">
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" aria-hidden />
          {place.address}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" asChild>
            <Link to={getPlannerPath(place.id)}>
              <Navigation aria-hidden />
              Cómo llego
            </Link>
          </Button>
          <Button size="sm" variant="outline" onClick={() => onShowOnMap(place.id)}>
            Ver en el mapa
          </Button>
        </div>
      </div>
    </article>
  )
}
