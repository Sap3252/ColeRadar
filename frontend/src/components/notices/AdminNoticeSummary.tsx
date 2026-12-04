import type { Notice } from '@coleradar/shared'
import { Badge } from '@/components/ui/badge'
import { NOTICE_TYPE_LABELS } from './noticeLabels'
import { formatNoticeDate, getNoticeStatus, NOTICE_STATUS_LABELS, type NoticeStatus } from './noticeStatus'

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

/** Título, estado, tipo, prioridad, líneas y fechas del aviso, como se ven en los listados del panel. */
export function AdminNoticeSummary({ notice }: { notice: Notice }) {
  const status = getNoticeStatus(notice)

  return (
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
  )
}
