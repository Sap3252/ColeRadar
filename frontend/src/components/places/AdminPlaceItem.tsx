import type { Place } from '@coleradar/shared'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { getEditPlacePath } from '@/routes/paths'
import { AdminPlaceSummary } from './AdminPlaceSummary'

interface AdminPlaceItemProps {
  place: Place
  onDelete: (place: Place) => void
}

export function AdminPlaceItem({ place, onDelete }: AdminPlaceItemProps) {
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <AdminPlaceSummary place={place} />
      <div className="flex shrink-0 flex-wrap gap-2">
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
