import '../config/zod.js';
import { createNoticeSchema } from '@coleradar/shared';
import mongoose from 'mongoose';
import { connectDB, mongoClient } from '../config/db.js';
import { NoticeModel } from '../modules/notices/notice.model.js';
import { buildSeedNotices } from './notices.data.js';
import { seedTestUsers } from './testUsers.js';

/**
 * Crea los usuarios de prueba y carga los avisos de ejemplo a nombre del admin. Se puede correr
 * varias veces: los avisos se identifican por título, así que se actualizan sus fechas y se
 * reactivan en lugar de duplicarse.
 */
async function seedNotices() {
  await connectDB();
  const { adminId } = await seedTestUsers();
  const notices = buildSeedNotices().map((notice) => createNoticeSchema.parse(notice));

  const result = await NoticeModel.bulkWrite(
    notices.map((notice) => ({
      updateOne: {
        filter: { title: notice.title },
        update: {
          $set: { ...notice, active: true, createdBy: adminId },
          $unset: { deletedAt: '', ...(notice.endsAt ? {} : { endsAt: '' }) },
        },
        upsert: true,
      },
    })),
  );

  console.log(`Avisos: ${result.upsertedCount} creados y ${result.matchedCount} actualizados`);
}

seedNotices()
  .catch((error) => {
    console.error('No se pudieron cargar los avisos:', error);
    process.exitCode = 1;
  })
  .finally(() => Promise.all([mongoose.disconnect(), mongoClient.close()]));
