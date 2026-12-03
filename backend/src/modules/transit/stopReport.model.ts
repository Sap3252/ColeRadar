import { model, Schema } from 'mongoose';

// Votos de "¿Pasó el colectivo?" (RF-20). No es un modelo del CRUD: solo sirven para decidir si una
// línea está marcada como posible desvío en una parada, y eso mira los últimos minutos.

/** Mongo borra solo los votos de más de un día: nadie los vuelve a mirar. */
const VOTE_RETENTION_SECONDS = 24 * 60 * 60;

const stopReportSchema = new Schema(
  {
    stopId: { type: String, required: true },
    /** Nombre de la línea, como en los arribos ("112 NEGRO"). */
    line: { type: String, required: true },
    userId: { type: String, required: true },
    passed: { type: Boolean, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

// Los votos de una línea en una parada se buscan siempre por fecha, al contarlos y al ver si el
// usuario ya votó.
stopReportSchema.index({ stopId: 1, line: 1, createdAt: -1 });
stopReportSchema.index({ createdAt: 1 }, { expireAfterSeconds: VOTE_RETENTION_SECONDS });

export const StopReportModel = model('StopReport', stopReportSchema, 'stopReports');
