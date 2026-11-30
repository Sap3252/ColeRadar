import { PLACE_CATEGORIES } from '@coleradar/shared';
import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

/**
 * Comparación de nombres en español sin distinguir mayúsculas ni acentos:
 * "Teatro El Círculo" y "teatro el circulo" cuentan como el mismo lugar.
 */
export const NAME_COLLATION = { locale: 'es', strength: 1 } as const;

// Las reglas de negocio se validan con Zod antes de llegar acá; el esquema solo protege la forma de los datos.
const placeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    aliases: { type: [String], required: true, default: [] },
    category: { type: String, enum: PLACE_CATEGORIES, required: true, index: true },
    address: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    imageUrl: { type: String },
    featured: { type: Boolean, required: true, default: false },
    active: { type: Boolean, required: true, default: true },
  },
  { timestamps: true },
);

// El nombre es único solo entre los activos: un lugar dado de baja no impide volver a cargarlo.
placeSchema.index(
  { name: 1 },
  { unique: true, collation: NAME_COLLATION, partialFilterExpression: { active: true } },
);

export type PlaceDocument = HydratedDocument<InferSchemaType<typeof placeSchema>>;

export const PlaceModel = model('Place', placeSchema);
