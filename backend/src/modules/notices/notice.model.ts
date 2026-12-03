import { MAX_PRIORITY, MIN_PRIORITY, NOTICE_TYPES } from '@coleradar/shared';
import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';

// Punto del problema en el mapa. Es un subdocumento (no un objeto anidado) para que un aviso sin
// ubicación devuelva undefined y no un objeto vacío.
const noticeLocationSchema = new Schema(
  {
    address: { type: String, required: true, trim: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  { _id: false },
);

// Las reglas de negocio se validan con Zod antes de llegar acá; el esquema solo protege la forma de los datos.
const noticeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    type: { type: String, enum: NOTICE_TYPES, required: true },
    affectedLines: { type: [String], required: true, index: true },
    startsAt: { type: Date, required: true },
    endsAt: { type: Date },
    priority: { type: Number, required: true, min: MIN_PRIORITY, max: MAX_PRIORITY },
    location: { type: noticeLocationSchema },
    active: { type: Boolean, required: true, default: true },
    // Usuario de Better Auth (colección "user") que publicó el aviso.
    createdBy: { type: Schema.Types.ObjectId, ref: 'user', required: true },
    deletedAt: { type: Date },
  },
  { timestamps: true },
);

export type NoticeDocument = HydratedDocument<InferSchemaType<typeof noticeSchema>>;

export const NoticeModel = model('Notice', noticeSchema);
