import { createPlaceSchema } from '@coleradar/shared';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { NAME_COLLATION, PlaceModel } from '../modules/places/place.model.js';
import { SEED_PLACES } from './places.data.js';

/**
 * Carga los lugares de ejemplo. Se puede correr varias veces: actualiza los que ya
 * existen (por nombre) en lugar de duplicarlos.
 */
async function seedPlaces() {
  await mongoose.connect(env.MONGODB_URI);
  await PlaceModel.syncIndexes();

  for (const seedPlace of SEED_PLACES) {
    const place = createPlaceSchema.parse(seedPlace);
    await PlaceModel.updateOne(
      { name: place.name, active: true },
      { $set: place },
      { upsert: true, collation: NAME_COLLATION },
    );
  }

  console.log(`Lugares cargados: ${SEED_PLACES.length}`);
}

seedPlaces()
  .catch((error) => {
    console.error('No se pudieron cargar los lugares:', error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
