import { NOTICE_SUGGESTION_SOURCES, NOTICE_SUGGESTION_STATUSES, NOTICE_TYPES } from '@coleradar/shared';
import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const noticeSuggestionSchema = new Schema(
  {
    source: { type: String, enum: NOTICE_SUGGESTION_SOURCES, required: true },
    // unique: cada desvío se lee una sola vez, aunque se busquen novedades muchas veces. Para las notas del
    // blog es su URL; para el documento de desvíos, una huella del texto del bloque (los desvíos no tienen id).
    sourceKey: { type: String, required: true, unique: true },
    sourceUrl: { type: String, required: true },
    title: { type: String, required: true },
    type: { type: String, enum: NOTICE_TYPES, required: true },
    description: { type: String, required: true },
    affectedLines: { type: [String], default: [] },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date, default: null },
    priority: { type: Number, required: true },
    // Texto para el buscador de direcciones; las sugerencias leídas antes de sumar este campo no lo tienen.
    place: { type: String, default: null },
    status: { type: String, enum: NOTICE_SUGGESTION_STATUSES, default: 'pending', index: true },
  },
  { timestamps: true },
);

export type NoticeSuggestionDocument = HydratedDocument<InferSchemaType<typeof noticeSuggestionSchema>>;

export const NoticeSuggestionModel = model('NoticeSuggestion', noticeSuggestionSchema);
