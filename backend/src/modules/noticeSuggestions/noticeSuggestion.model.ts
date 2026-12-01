import { NOTICE_SUGGESTION_STATUSES, NOTICE_TYPES } from '@coleradar/shared';
import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

const noticeSuggestionSchema = new Schema(
  {
    // unique: cada nota del Ente se sugiere una sola vez, aunque se busquen novedades muchas veces.
    sourceUrl: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    summary: { type: String, default: '' },
    publishedAt: { type: Date, required: true },
    type: { type: String, enum: NOTICE_TYPES, required: true },
    description: { type: String, required: true },
    affectedLines: { type: [String], default: [] },
    status: { type: String, enum: NOTICE_SUGGESTION_STATUSES, default: 'pending', index: true },
  },
  { timestamps: true },
);

export type NoticeSuggestionDocument = HydratedDocument<InferSchemaType<typeof noticeSuggestionSchema>>;

export const NoticeSuggestionModel = model('NoticeSuggestion', noticeSuggestionSchema);
