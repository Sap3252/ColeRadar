import { model, Schema } from 'mongoose';

// Líneas marcadas como posible desvío en una parada (RF-20). La marca dura más que los votos que la
// causaron (60 minutos contra 15), por eso se guarda aparte en lugar de recalcularla con los votos.

const possibleDetourSchema = new Schema({
  stopId: { type: String, required: true },
  line: { type: String, required: true },
  until: { type: Date, required: true },
});

// Una sola marca por línea y parada: un voto nuevo la renueva en lugar de sumar otra.
possibleDetourSchema.index({ stopId: 1, line: 1 }, { unique: true });
// Mongo la borra sola al vencer (revisa cada minuto: por eso las consultas también filtran por until).
possibleDetourSchema.index({ until: 1 }, { expireAfterSeconds: 0 });

export const PossibleDetourModel = model('PossibleDetour', possibleDetourSchema, 'possibleDetours');
