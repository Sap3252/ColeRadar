import type { Notice } from '@coleradar/shared'
import { ArchiveRestore, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AdminNoticeSummary } from './AdminNoticeSummary'

interface DeactivatedNoticeItemProps {
  notice: Notice
  isRestoring: boolean
  onRestore: (notice: Notice) => void
  onDelete: (notice: Notice) => void
}

export function DeactivatedNoticeItem({ notice, isRestoring, onRestore, onDelete }: DeactivatedNoticeItemProps) {
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <AdminNoticeSummary notice={notice} />
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button variant="outline" size="sm" disabled={isRestoring} onClick={() => onRestore(notice)}>
          <ArchiveRestore aria-hidden />
          {isRestoring ? 'Recuperando…' : 'Recuperar'}
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(notice)}>
          <Trash2 aria-hidden />
          Eliminar definitivamente
        </Button>
      </div>
    </li>
  )
}
