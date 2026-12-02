import { z } from 'zod'
import { paginationQuerySchema } from './pagination.js'

// Sesiones abiertas, para el panel de usuarios (RF-17): el admin ve quién está conectado y desde
// dónde, y puede cerrar una sesión (por ejemplo, la de un celular perdido).

const OBJECT_ID = /^[0-9a-f]{24}$/i

export const adminSessionsQuerySchema = paginationQuerySchema.extend({
  userId: z
    .string()
    .regex(OBJECT_ID, 'El id de usuario no es válido')
    .optional()
    .describe('Solo las sesiones de este usuario; sin él, las de todos'),
})

export type AdminSessionsQuery = z.infer<typeof adminSessionsQuerySchema>

/** Sesión tal como la ve el panel de administración. Las fechas viajan como texto ISO 8601. */
export interface AdminSession {
  id: string
  user: { id: string; name: string; email: string }
  /** Cuándo inició sesión. */
  createdAt: string
  /** Si no se usa ni se cierra antes, vence sola en esta fecha. */
  expiresAt: string
  ipAddress: string | null
  /** Navegador y sistema desde donde entró, como lo informa el navegador. */
  userAgent: string | null
  /** Es la sesión del admin que está mirando el panel: esa se cierra con "Salir". */
  isCurrent: boolean
}
