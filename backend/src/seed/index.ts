import '../config/zod.js';
import mongoose from 'mongoose';
import { connectDB, mongoClient } from '../config/db.js';
import { seedNotices } from './notices.js';
import { seedUsers } from './users.js';

// Carga los datos de ejemplo en la base del MONGODB_URI del .env: npm run seed
async function main() {
  await connectDB();
  const { adminId } = await seedUsers();
  await seedNotices(adminId);
}

main()
  .catch((err) => {
    console.error('No se pudo completar el seed:', err);
    process.exitCode = 1;
  })
  .finally(() => Promise.all([mongoose.disconnect(), mongoClient.close()]));
