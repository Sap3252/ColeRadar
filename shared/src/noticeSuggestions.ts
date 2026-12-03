import { z } from 'zod'
import type { NoticeType } from './notices.js'

/**
 * Estados de una sugerencia: pendiente de revisar, usada para publicar un aviso, descartada por el admin
 * o vencida (el desvío ya terminó cuando se leyó). Todas se guardan, para no volver a leer el mismo desvío.
 */
export const NOTICE_SUGGESTION_STATUSES = ['pending', 'used', 'dismissed', 'expired'] as const

export type NoticeSuggestionStatus = (typeof NOTICE_SUGGESTION_STATUSES)[number]

/**
 * De dónde sale la sugerencia: el documento de desvíos que publica el Ente de la Movilidad (uno por
 * desvío) o una nota de su blog (refuerzos por eventos, cambios de recorrido).
 */
export const NOTICE_SUGGESTION_SOURCES = ['emr-desvios', 'emr-blog'] as const

export type NoticeSuggestionSource = (typeof NOTICE_SUGGESTION_SOURCES)[number]

/** Lo único que puede hacer el admin con una sugerencia: marcarla como usada o descartarla. */
export const updateNoticeSuggestionSchema = z.object({
  status: z.enum(['used', 'dismissed'], { error: 'Estado de sugerencia inválido' }),
})

export type UpdateNoticeSuggestionInput = z.infer<typeof updateNoticeSuggestionSchema>

/**
 * Borrador de aviso que armó el LLM a partir de un desvío publicado por el Ente de la Movilidad.
 * El admin lo revisa antes de publicarlo.
 */
export interface NoticeSuggestion {
  id: string
  source: NoticeSuggestionSource
  /** Dónde ver el texto original: el documento de desvíos o la nota del blog. */
  sourceUrl: string
  title: string
  type: NoticeType
  description: string
  /** Nombres de línea de la API municipal, ya validados contra los que tenemos. */
  affectedLines: string[]
  startsAt: string
  /** null cuando el Ente no dice hasta cuándo ("hasta finalización"). */
  endsAt: string | null
  priority: number
  /**
   * Dónde está el problema, en texto para el buscador de direcciones ("Santiago 700", "Santiago y
   * Córdoba"). null si el Ente no nombra un lugar concreto. Lo ubica el navegador del admin, porque la
   * API municipal no les responde a los servidores en la nube.
   */
  place: string | null
  status: NoticeSuggestionStatus
}

export interface SyncNoticeSuggestionsResult {
  /** Desvíos nuevos que quedaron para revisar. */
  added: number
  /** Desvíos que no se pudieron convertir en borrador (se reintentan en la próxima búsqueda). */
  failed: number
}
