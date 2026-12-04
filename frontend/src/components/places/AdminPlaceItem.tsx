import type { Place } from '@coleradar/shared'
import { Pencil, Star, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getEditPlacePath } from '@/routes/paths'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PlaceImage } from './PlaceImage'

interface AdminPlaceItemProps {
  place: Place
  onDelete: (place: Place) => void
}

export function AdminPlaceItem({ place, onDelete }: AdminPlaceItemProps) {
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-center gap-3">
        {place.imageUrl && (
          <PlaceImage key={place.imageUrl} src={place.imageUrl} className="aspect-square size-12 shrink-0 rounded-md" />
        )}
        <div className="min-w-0 space-y-1">
          <p className="flex items-center gap-2 font-medium">
            <span className="truncate">{place.name}</span>
            {place.featured && (
              <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" aria-label="Destacado" />
            )}
          </p>
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Badge variant="secondary">{PLACE_CATEGORY_LABELS[place.category]}</Badge>
            {place.address}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={getEditPlacePath(place.id)}>
            <Pencil aria-hidden />
            Editar
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(place)}>
          <Trash2 aria-hidden />
          Eliminar
        </Button>
      </div>
    </li>
  )
}
