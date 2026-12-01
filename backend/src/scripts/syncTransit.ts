import '../config/zod.js';
import mongoose from 'mongoose';
import { connectDB, mongoClient } from '../config/db.js';
import { syncStaticTransitData } from '../modules/transit/transit.service.js';

// Copia a Mongo (la base del MONGODB_URI del .env) las líneas, recorridos y paradas de la API municipal.
// Hay que correrlo desde una PC en Argentina, porque la API no les responde a los servidores en la nube:
// npm run sync:transit
async function syncTransit() {
  await connectDB();
  console.log('Copiando los datos de la API municipal…');
  await syncStaticTransitData((message) => console.log(message));
  console.log('Listo: producción ya puede mostrar estos datos.');
}

syncTransit()
  .catch((error) => {
    console.error('No se pudo completar la copia:', error);
    process.exitCode = 1;
  })
  .finally(() => Promise.all([mongoose.disconnect(), mongoClient.close()]));
