import '../config/zod.js';
import mongoose from 'mongoose';
import { connectDB, mongoClient } from '../config/db.js';
import { syncNoticeSuggestions } from '../modules/noticeSuggestions/noticeSuggestion.service.js';

// Busca las notas nuevas de desvíos, cortes y refuerzos del Ente de la Movilidad y las guarda como
// sugerencias de avisos en la base del MONGODB_URI del .env. Es lo mismo que el botón del panel de avisos, por si el servidor
// en la nube no puede llegar al sitio del Ente: npm run sync:detours
async function syncDetours() {
  await connectDB();
  console.log('Buscando novedades en el sitio del Ente de la Movilidad…');
  const { added, failed } = await syncNoticeSuggestions();
  console.log(added === 0 ? 'No hay novedades.' : `Listo: ${added} sugerencias nuevas en el panel de avisos.`);
  if (failed > 0) console.log(`${failed} desvíos no se pudieron leer; se reintentan en la próxima búsqueda.`);
}

syncDetours()
  .catch((error) => {
    console.error('No se pudo completar la búsqueda:', error);
    process.exitCode = 1;
  })
  .finally(() => Promise.all([mongoose.disconnect(), mongoClient.close()]));
