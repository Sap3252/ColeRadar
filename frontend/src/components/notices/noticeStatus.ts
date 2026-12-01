import type { Notice } from '@coleradar/shared'

/** scheduled = todavía no empezó, current = vigente, finished = ya terminó. */
export type NoticeStatus = 'scheduled' | 'current' | 'finished'

export const NOTICE_STATUS_LABELS: Record<NoticeStatus, string> = {
  scheduled: 'Programado',
  current: 'Vigente',
  finished: 'Finalizado',
}

export function getNoticeStatus(
  { startsAt, endsAt }: Pick<Notice, 'startsAt' | 'endsAt'>,
  now = new Date(),
): NoticeStatus {
  if (new Date(startsAt) > now) return 'scheduled'
  if (endsAt && new Date(endsAt) <= now) return 'finished'
  return 'current'
}

const dateTimeFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'short',
  timeStyle: 'short',
  hourCycle: 'h23',
})

/** "30/11/26, 15:00" en la hora local de quien mira la página. */
export const formatNoticeDate = (isoDate: string) => dateTimeFormatter.format(new Date(isoDate))

const dayFormatter = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'numeric' })

/** "30/11", para rangos cortos como "del 6/11 al 13/11". */
export const formatNoticeDay = (isoDate: string) => dayFormatter.format(new Date(isoDate))
