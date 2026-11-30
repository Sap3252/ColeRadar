import type { Notice } from '@coleradar/shared'
import { Pencil, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getEditNoticePath } from '@/routes/paths'
import { NOTICE_TYPE_LABELS } from './noticeLabels'
import { formatNoticeDate, getNoticeStatus, NOTICE_STATUS_LABELS, type NoticeStatus } from './noticeStatus'

interface AdminNoticeItemProps {
  notice: Notice
  onDelete: (notice: Notice) => void
}

const STATUS_BADGE_VARIANTS: Record<NoticeStatus, 'default' | 'outline' | 'secondary'> = {
  current: 'default',
  scheduled: 'outline',
  finished: 'secondary',
}

function NoticeDates({ startsAt, endsAt }: Pick<Notice, 'startsAt' | 'endsAt'>) {
  const end = endsAt ? `hasta ${formatNoticeDate(endsAt)}` : 'sin fecha de fin'
  return (
    <span>
      Desde {formatNoticeDate(startsAt)}, {end}
    </span>
  )
}

export function AdminNoticeItem({ notice, onDelete }: AdminNoticeItemProps) {
  const status = getNoticeStatus(notice)

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          <span>{notice.title}</span>
          <Badge variant={STATUS_BADGE_VARIANTS[status]}>{NOTICE_STATUS_LABELS[status]}</Badge>
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">{NOTICE_TYPE_LABELS[notice.type]}</Badge>
          <span>Prioridad {notice.priority}</span>
          <span aria-hidden>·</span>
          <span>{notice.affectedLines.join(', ')}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          <NoticeDates startsAt={notice.startsAt} endsAt={notice.endsAt} />
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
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
