import type { Place } from '@coleradar/shared'
import { ArchiveRestore, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminPlaceSummary } from './AdminPlaceSummary'

interface DeactivatedPlaceItemProps {
  place: Place
  isRestoring: boolean
  onRestore: (place: Place) => void
  onDelete: (place: Place) => void
}

export function DeactivatedPlaceItem({ place, isRestoring, onRestore, onDelete }: DeactivatedPlaceItemProps) {
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <AdminPlaceSummary place={place} />
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={isRestoring} onClick={() => onRestore(place)}>
          <ArchiveRestore aria-hidden />
          {isRestoring ? 'Recuperando…' : 'Recuperar'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(place)}>
          <Trash2 aria-hidden />
          Eliminar definitivamente
        </Button>
      </div>
    </li>
  )
}
