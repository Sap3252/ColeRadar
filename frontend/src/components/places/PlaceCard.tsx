import type { Place } from '@coleradar/shared'
import { MapPin, Navigation, Star } from 'lucide-react'
import { Link } from 'react-router'
import { SURFACE } from '@/components/layout/surfaces'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getPlannerPath } from '@/routes/paths'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PlaceImage } from './PlaceImage'

interface PlaceCardProps {
  place: Place
  isSelected: boolean
  onShowOnMap: (placeId: string) => void
}

export function PlaceCard({ place, isSelected, onShowOnMap }: PlaceCardProps) {
  return (
    <article
      className={cn(
        SURFACE,
        'space-y-3 p-4 transition-colors',
        isSelected && 'ring-2 ring-primary',
      )}
    >
      {place.imageUrl && <PlaceImage key={place.imageUrl} src={place.imageUrl} />}
      <div className="space-y-1.5">
        <h2 className="flex items-start gap-2 font-medium">
          {place.name}
          {place.featured && (
            <Star className="mt-0.5 size-4 shrink-0 fill-signal text-warning" aria-label="Destacado" />
          )}
        </h2>
        <Badge variant="secondary">{PLACE_CATEGORY_LABELS[place.category]}</Badge>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-3.5 shrink-0" aria-hidden />
          {place.address}
        </p>
      </div>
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
    </article>
  )
}
