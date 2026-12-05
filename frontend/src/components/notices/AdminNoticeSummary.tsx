import type { Notice } from '@coleradar/shared'
import { Badge } from '@/components/ui/badge'
import { isUrgentNotice, NOTICE_TYPE_LABELS } from './noticeLabels'
import { NoticeLines } from './NoticeLines'
import { formatNoticeDate, getNoticeStatus, NOTICE_STATUS_LABELS, type NoticeStatus } from './noticeStatus'
import { NoticeTypeIcon } from './NoticeTypeIcon'

const STATUS_BADGE_VARIANTS: Record<NoticeStatus, 'default' | 'outline' | 'secondary'> = {
  current: 'default',
  scheduled: 'outline',
  finished: 'secondary',
}

function describeDates({ startsAt, endsAt }: Pick<Notice, 'startsAt' | 'endsAt'>): string {
  const end = endsAt ? `hasta ${formatNoticeDate(endsAt)}` : 'sin fecha de fin'
  return `Desde ${formatNoticeDate(startsAt)}, ${end}`
}

/** Título, estado, tipo, prioridad, líneas y fechas del aviso, como se ven en los listados del panel. */
export function AdminNoticeSummary({ notice }: { notice: Notice }) {
  const status = getNoticeStatus(notice)

  return (
    <div className="flex min-w-0 gap-3">
      <NoticeTypeIcon type={notice.type} priority={notice.priority} />
      <div className="min-w-0 space-y-2">
        <div className="space-y-1">
          <p className="flex flex-wrap items-center gap-1.5">
            <Badge variant={isUrgentNotice(notice.priority) ? 'destructive' : 'secondary'}>
              {NOTICE_TYPE_LABELS[notice.type]}
            </Badge>
            <Badge variant={STATUS_BADGE_VARIANTS[status]}>{NOTICE_STATUS_LABELS[status]}</Badge>
          </p>
          <p className="leading-snug font-semibold">{notice.title}</p>
        </div>
        <NoticeLines lines={notice.affectedLines} />
        <div className="text-sm text-muted-foreground tabular-nums">
          <p>Prioridad {notice.priority}</p>
          <p>{describeDates(notice)}</p>
        </div>
      </div>
    </div>
  )
}
