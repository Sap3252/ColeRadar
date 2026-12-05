import type { Notice } from '@coleradar/shared'
import { cn } from '@/lib/utils'
import { isUrgentNotice } from './noticeLabels'
import { NOTICE_TYPE_ICONS } from './noticeIcons'

/** Ícono del tipo de aviso: rojo si es urgente y ámbar si no. Va junto a la etiqueta del tipo. */
export function NoticeTypeIcon({ type, priority }: Pick<Notice, 'type' | 'priority'>) {
  const Icon = NOTICE_TYPE_ICONS[type]
  return (
    <Icon
      className={cn('mt-0.5 size-5 shrink-0', isUrgentNotice(priority) ? 'text-destructive' : 'text-warning')}
      aria-hidden
    />
  )
}
