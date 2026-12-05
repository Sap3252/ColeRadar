import type { Notice } from '@coleradar/shared'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { getEditNoticePath } from '@/routes/paths'
import { AdminNoticeSummary } from './AdminNoticeSummary'

interface AdminNoticeItemProps {
  notice: Notice
  onDelete: (notice: Notice) => void
}

export function AdminNoticeItem({ notice, onDelete }: AdminNoticeItemProps) {
  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <AdminNoticeSummary notice={notice} />
      <div className="flex shrink-0 flex-wrap gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={getEditNoticePath(notice.id)}>
            <Pencil aria-hidden />
            Editar
          </Link>
        </Button>
        <Button variant="outline" size="sm" onClick={() => onDelete(notice)}>
          <Trash2 aria-hidden />
          Eliminar
        </Button>
      </div>
    </li>
  )
}
