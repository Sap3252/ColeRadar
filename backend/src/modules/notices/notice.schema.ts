import { paginationQuerySchema } from '@coleradar/shared';
import { z } from 'zod';
import { booleanQueryParam } from '../../utils/queryParams.js';

export const listNoticesQuerySchema = paginationQuerySchema.extend({
  /** Solo los avisos que afectan a esta línea, por ejemplo "101 NEGRO". */
  line: z.string().trim().min(1, 'Indicá una línea').optional(),
  /** Solo los vigentes: ya empezaron y todavía no terminaron. */
  current: booleanQueryParam('current').default(false),
});

export const deleteNoticeQuerySchema = z.object({
  /** true borra el aviso de la base (baja física); si no, se oculta (baja lógica). */
  hard: booleanQueryParam('hard').default(false),
});

export type ListNoticesQuery = z.infer<typeof listNoticesQuerySchema>;
