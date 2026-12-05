import { MAX_PRIORITY, MIN_PRIORITY, type NoticeType } from '@coleradar/shared'

/** Cómo se muestra cada tipo: en la API viajan sin acentos ni mayúsculas. */
export const NOTICE_TYPE_LABELS: Record<NoticeType, string> = {
  desvio: 'Desvío',
  corte: 'Corte',
  refuerzo: 'Refuerzo',
  paro: 'Paro',
  otro: 'Otro',
}

function getPriorityLabel(priority: number): string {
  if (priority === MAX_PRIORITY) return `${priority} (urgente)`
  if (priority === MIN_PRIORITY) return `${priority} (baja)`
  return String(priority)
}

/** Opciones del selector de prioridad, de la más urgente a la más baja. */
export const PRIORITY_OPTIONS = Array.from({ length: MAX_PRIORITY - MIN_PRIORITY + 1 }, (_, index) => {
  const priority = MAX_PRIORITY - index
  return { value: String(priority), label: getPriorityLabel(priority) }
})

/** Desde esta prioridad el aviso es urgente: se resalta en rojo en lugar de ámbar. */
const URGENT_PRIORITY = 4

export const isUrgentNotice = (priority: number) => priority >= URGENT_PRIORITY
