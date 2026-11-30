import type { PersistentStore } from '../../utils/cache.js';
import { TransitCacheModel } from './transitCache.model.js';

/** Guarda en Mongo una copia de cada dato, con un prefijo por tipo ("route:1073", "stop:5867"). */
export function createMongoStore<T>(prefix: string): PersistentStore<T> {
  const toKey = (key: string) => `${prefix}:${key}`;

  return {
    async read(key) {
      const document = await TransitCacheModel.findOne({ key: toKey(key) }).lean();
      if (!document) return null;
      // El valor lo guardó write con este mismo tipo.
      const value: unknown = document.value;
      return { value: value as T, savedAt: document.fetchedAt };
    },

    async write(key, value) {
      // Un "no existe" (null) no se guarda: no sirve como respaldo si la API se cae.
      if (value === null) return;
      await TransitCacheModel.updateOne(
        { key: toKey(key) },
        { $set: { value, fetchedAt: new Date() } },
        { upsert: true },
      );
    },
  };
}
