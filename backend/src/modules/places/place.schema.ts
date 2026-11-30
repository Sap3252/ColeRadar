import { paginationQuerySchema, PLACE_CATEGORIES } from '@coleradar/shared';
import { z } from 'zod';
import { booleanQueryParam } from '../../utils/queryParams.js';

export const listPlacesQuerySchema = paginationQuerySchema.extend({
  category: z.enum(PLACE_CATEGORIES, { error: 'Categoría inválida' }).optional(),
  /** true trae solo los destacados; false, solo los que no lo son. */
  featured: booleanQueryParam('featured').optional(),
  /** Busca en el nombre y en los alias, por ejemplo "monumento". */
  search: z.string().trim().min(1, 'Escribí algo para buscar').optional(),
});

export const deletePlaceQuerySchema = z.object({
  /** true borra el lugar de la base (baja física); si no, se oculta (baja lógica). */
  hard: booleanQueryParam('hard').default(false),
});

export type ListPlacesQuery = z.infer<typeof listPlacesQuerySchema>;
