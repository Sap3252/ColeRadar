import { paginationQuerySchema } from '@coleradar/shared';
import { z } from 'zod';
import { booleanQueryParam } from '../../utils/queryParams.js';

export const listNoticesQuerySchema = paginationQuerySchema.extend({
  line: z
    .string()
    .trim()
    .min(1, 'Indicá una línea')
    .optional()
    .describe('Solo los avisos que afectan a esta línea, por ejemplo "101 NEGRO"'),
  current: booleanQueryParam('current')
    .default(false)
    .describe('true: solo los vigentes (ya empezaron y todavía no terminaron)'),
});

export const deleteNoticeQuerySchema = z.object({
  hard: booleanQueryParam('hard')
    .default(false)
    .describe('true borra el aviso de la base (baja física); si no, se oculta (baja lógica)'),
});

export type ListNoticesQuery = z.infer<typeof listNoticesQuerySchema>;
