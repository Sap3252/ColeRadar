import { z } from 'zod'
import type { NoticeType } from './notices.js'

/**
 * Estados de una sugerencia: pendiente de revisar, usada para publicar un aviso o descartada.
 * Las usadas y descartadas se guardan igual, para no volver a sugerir la misma nota.
 */
export const NOTICE_SUGGESTION_STATUSES = ['pending', 'used', 'dismissed'] as const

export type NoticeSuggestionStatus = (typeof NOTICE_SUGGESTION_STATUSES)[number]

/** Lo único que puede hacer el admin con una sugerencia: marcarla como usada o descartarla. */
export const updateNoticeSuggestionSchema = z.object({
  status: z.enum(['used', 'dismissed'], { error: 'Estado de sugerencia inválido' }),
})

export type UpdateNoticeSuggestionInput = z.infer<typeof updateNoticeSuggestionSchema>

/**
 * Nota de desvíos o cortes publicada por el Ente de la Movilidad, con un borrador de aviso armado a
 * partir de ella. El admin la revisa antes de publicarla: las líneas y el tipo se detectan del texto.
 */
export interface NoticeSuggestion {
  id: string
  /** Dirección de la nota en emr.gov.ar. */
  sourceUrl: string
  title: string
  /** Bajada de la nota. */
  summary: string
  publishedAt: string
  /** Borrador del aviso. */
  type: NoticeType
  description: string
  affectedLines: string[]
  status: NoticeSuggestionStatus
}

export interface SyncNoticeSuggestionsResult {
  /** Notas nuevas guardadas como sugerencias. */
  added: number
}
