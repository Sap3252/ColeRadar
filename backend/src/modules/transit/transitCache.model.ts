import { model, Schema } from 'mongoose';

// Copia del último dato bueno de la API municipal (líneas, recorridos y paradas). No es un modelo del
// CRUD: sirve para seguir mostrando transporte si la API se cae y el servidor se reinició.
const transitCacheSchema = new Schema({
  /** Qué dato es, por ejemplo "route:1073" o "stop:5867". */
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, required: true },
  /** Cuándo se trajo de la API municipal. */
  fetchedAt: { type: Date, required: true },
});

export const TransitCacheModel = model('TransitCache', transitCacheSchema, 'transitCache');
