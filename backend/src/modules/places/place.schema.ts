import { paginationQuerySchema, PLACE_CATEGORIES } from '@coleradar/shared';
import { z } from 'zod';
import { booleanQueryParam } from '../../utils/queryParams.js';

// Las descripciones se muestran en la documentación de /api/docs.
export const listPlacesQuerySchema = paginationQuerySchema.extend({
  category: z.enum(PLACE_CATEGORIES, { error: 'Categoría inválida' }).optional().describe('Solo los de esa categoría'),
  featured: booleanQueryParam('featured')
    .optional()
    .describe('true trae solo los destacados; false, solo los que no lo son'),
  search: z
    .string()
    .trim()
    .min(1, 'Escribí algo para buscar')
    .optional()
    .describe('Busca en el nombre y en los alias, por ejemplo "monumento"'),
});

export const deletePlaceQuerySchema = z.object({
  hard: booleanQueryParam('hard')
    .default(false)
    .describe('true borra el lugar de la base (baja física); si no, se oculta (baja lógica)'),
});

export type ListPlacesQuery = z.infer<typeof listPlacesQuerySchema>;
