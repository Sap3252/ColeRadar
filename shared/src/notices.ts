import { z } from 'zod'
import { emptyToUndefined } from './emptyValues.js'
import { coordinatesSchema } from './location.js'

export const NOTICE_TYPES = ['desvio', 'corte', 'refuerzo', 'paro', 'otro'] as const
export const MIN_PRIORITY = 1
export const MAX_PRIORITY = 5
export const NOTICE_TITLE_MAX_LENGTH = 120
export const NOTICE_DESCRIPTION_MAX_LENGTH = 2000
export const NOTICE_ADDRESS_MAX_LENGTH = 120

/** Dónde está el problema (la obra, el corte): se marca en el mapa de cada línea afectada. */
export const noticeLocationSchema = coordinatesSchema.extend({
  /** Como lo escribe el buscador de direcciones, por ejemplo "SANTIAGO y CORDOBA". */
  address: z
    .string()
    .trim()
    .min(1, 'La dirección es obligatoria')
    .max(NOTICE_ADDRESS_MAX_LENGTH, `La dirección no puede superar los ${NOTICE_ADDRESS_MAX_LENGTH} caracteres`),
})

export type NoticeLocation = z.infer<typeof noticeLocationSchema>

const noticeFields = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(NOTICE_TITLE_MAX_LENGTH, `El título no puede superar los ${NOTICE_TITLE_MAX_LENGTH} caracteres`),
  description: z
    .string()
    .trim()
    .min(1, 'La descripción es obligatoria')
    .max(NOTICE_DESCRIPTION_MAX_LENGTH, `La descripción no puede superar los ${NOTICE_DESCRIPTION_MAX_LENGTH} caracteres`),
  type: z.enum(NOTICE_TYPES, { error: 'Tipo de aviso inválido' }),
  /** Nombres de línea tal como los publica la API municipal, por ejemplo "101 NEGRO". */
  affectedLines: z
    .array(z.string().trim().min(1, 'La línea no puede estar vacía'))
    .min(1, 'Indicá al menos una línea afectada')
    .refine((lines) => new Set(lines).size === lines.length, 'No repitas líneas afectadas'),
  startsAt: z.preprocess(
    emptyToUndefined,
    z.coerce.date({ error: 'La fecha de inicio es obligatoria' }),
  ),
  endsAt: z.preprocess(
    emptyToUndefined,
    z.coerce.date({ error: 'La fecha de fin es inválida' }).optional(),
  ),
  priority: z.coerce
    .number()
    .int('La prioridad debe ser un número entero')
    .min(MIN_PRIORITY, `La prioridad mínima es ${MIN_PRIORITY}`)
    .max(MAX_PRIORITY, `La prioridad máxima es ${MAX_PRIORITY}`),
  /** Opcional: no todos los avisos tienen un punto (un paro afecta toda la línea). */
  location: z.preprocess(emptyToUndefined, noticeLocationSchema.optional()),
})

const endsAfterStart = (notice: { startsAt?: Date; endsAt?: Date }) =>
  !notice.startsAt || !notice.endsAt || notice.endsAt > notice.startsAt

const ENDS_BEFORE_START_ERROR = {
  message: 'La fecha de fin debe ser posterior a la de inicio',
  path: ['endsAt'],
}

export const createNoticeSchema = noticeFields.refine(endsAfterStart, ENDS_BEFORE_START_ERROR)

export const updateNoticeSchema = noticeFields
  .partial()
  .refine(endsAfterStart, ENDS_BEFORE_START_ERROR)

export type NoticeType = (typeof NOTICE_TYPES)[number]
export type CreateNoticeInput = z.infer<typeof createNoticeSchema>
export type UpdateNoticeInput = z.infer<typeof updateNoticeSchema>

/** Aviso tal como lo devuelve la API. Las fechas viajan como texto ISO 8601. */
export interface Notice {
  id: string
  title: string
  description: string
  type: NoticeType
  affectedLines: string[]
  startsAt: string
  endsAt?: string
  priority: number
  /** No viene si el aviso no tiene un punto en el mapa. */
  location?: NoticeLocation
  active: boolean
  /** Id del usuario admin que lo publicó. */
  createdBy: string
  createdAt: string
  updatedAt: string
  deletedAt?: string
}
