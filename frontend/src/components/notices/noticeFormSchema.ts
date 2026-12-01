import { createNoticeSchema, type Notice, type NoticeSuggestion } from '@coleradar/shared'
import { z } from 'zod'

const MINUTE_MS = 60 * 1000

/** "101 NEGRO, 143 136 137 ROJO" → ["101 NEGRO", "143 136 137 ROJO"] */
function splitLines(text: string): string[] {
  return text
    .split(',')
    .map((line) => line.trim())
    .filter(Boolean)
}

/**
 * Fecha ISO → "2026-11-30T15:00", el formato de <input type="datetime-local">, en la hora local.
 * toISOString siempre da la hora UTC, por eso primero se corre la fecha según la zona horaria.
 */
function toDateTimeLocal(isoDate: string): string {
  const date = new Date(isoDate)
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * MINUTE_MS)
  return localDate.toISOString().slice(0, 16)
}

// El formulario maneja todo como texto (las líneas van en un solo campo y las fechas salen del
// selector de fecha). Después de separar las líneas se valida con el mismo esquema del backend,
// que convierte fechas y prioridad y controla que el fin sea posterior al inicio.
export const noticeFormSchema = z
  .object({
    title: z.string(),
    description: z.string(),
    type: z.string(),
    affectedLines: z.string(),
    startsAt: z.string(),
    endsAt: z.string(),
    priority: z.string(),
  })
  // unknown: el esquema compartido acepta cualquier entrada (él convierte fechas y números) y
  // TypeScript solo deja encadenarlo si este paso no promete un tipo más específico.
  .transform((values): unknown => ({ ...values, affectedLines: splitLines(values.affectedLines) }))
  .pipe(createNoticeSchema)

export type NoticeFormValues = z.input<typeof noticeFormSchema>
export type NoticeFormOutput = z.output<typeof noticeFormSchema>

export const EMPTY_NOTICE_FORM: NoticeFormValues = {
  title: '',
  description: '',
  type: '',
  affectedLines: '',
  startsAt: '',
  endsAt: '',
  priority: '3',
}

/**
 * Borrador a partir de una nota del Ente: empieza el día que se publicó y sin fecha de fin, porque las
 * fechas del desvío o del refuerzo vienen escritas en el texto de la nota y las tiene que completar el admin.
 */
export function toNoticeFormValuesFromSuggestion(suggestion: NoticeSuggestion): NoticeFormValues {
  return {
    ...EMPTY_NOTICE_FORM,
    title: suggestion.title,
    description: suggestion.description,
    type: suggestion.type,
    affectedLines: suggestion.affectedLines.join(', '),
    startsAt: toDateTimeLocal(suggestion.publishedAt),
  }
}

export function toNoticeFormValues(notice: Notice): NoticeFormValues {
  return {
    title: notice.title,
    description: notice.description,
    type: notice.type,
    affectedLines: notice.affectedLines.join(', '),
    startsAt: toDateTimeLocal(notice.startsAt),
    endsAt: notice.endsAt ? toDateTimeLocal(notice.endsAt) : '',
    priority: String(notice.priority),
  }
}
