import type { NoticeType } from '@coleradar/shared'
import { Ban, BusFront, Construction, Info, Split, type LucideIcon } from 'lucide-react'

/** Cada tipo de aviso con su ícono, para distinguirlos de un vistazo y no solo por el texto. */
export const NOTICE_TYPE_ICONS: Record<NoticeType, LucideIcon> = {
  desvio: Split,
  corte: Construction,
  refuerzo: BusFront,
  paro: Ban,
  otro: Info,
}
