interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

/** Segundo nivel de la caché: guarda los valores fuera de la memoria para que sobrevivan a un reinicio. */
export interface PersistentStore<T> {
  read(key: string): Promise<{ value: T; savedAt: Date } | null>;
  write(key: string, value: T): Promise<void>;
}

interface CacheOptions<T> {
  /** Cuánto tiempo se considera fresco un valor. */
  ttlMs: number;
  /** Máximo de valores guardados en memoria: al pasarlo se descarta el más viejo. */
  maxEntries: number;
  /** Opcional: dónde guardar una copia que sobreviva a los reinicios del servidor. */
  persistentStore?: PersistentStore<T>;
}

/**
 * Caché para no saturar una fuente externa. Reglas:
 * - Mientras un valor está fresco (en memoria o en el almacén persistente), se devuelve sin
 *   consultar la fuente.
 * - Si varios pedidos piden lo mismo a la vez, se hace una sola consulta y todos esperan esa.
 * - Si la fuente falla, se devuelve el último valor conocido aunque esté vencido: primero el de la
 *   memoria y, si el servidor se reinició, el del almacén persistente. Si no hay ninguno, se
 *   propaga el error.
 * Si falla el almacén persistente, la caché sigue funcionando solo en memoria.
 */
export function createCache<T>({ ttlMs, maxEntries, persistentStore }: CacheOptions<T>) {
  const entries = new Map<string, CacheEntry<T>>();
  const pending = new Map<string, Promise<T>>();

  function remember(key: string, value: T, savedAt = Date.now()) {
    // Se borra y se vuelve a insertar para que quede al final: el Map conserva el orden de inserción.
    entries.delete(key);
    entries.set(key, { value, expiresAt: savedAt + ttlMs });
    if (entries.size > maxEntries) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey !== undefined) entries.delete(oldestKey);
    }
  }

  async function readPersisted(key: string) {
    try {
      return (await persistentStore?.read(key)) ?? null;
    } catch (error) {
      console.error('No se pudo leer la caché persistente:', error);
      return null;
    }
  }

  async function writePersisted(key: string, value: T) {
    try {
      await persistentStore?.write(key, value);
    } catch (error) {
      console.error('No se pudo guardar la caché persistente:', error);
    }
  }

  async function load(key: string, loader: () => Promise<T>): Promise<T> {
    try {
      const persisted = await readPersisted(key);
      if (persisted && persisted.savedAt.getTime() + ttlMs > Date.now()) {
        remember(key, persisted.value, persisted.savedAt.getTime());
        return persisted.value;
      }

      try {
        const value = await loader();
        remember(key, value);
        await writePersisted(key, value);
        return value;
      } catch (error) {
        const stale = entries.get(key)?.value ?? persisted?.value;
        if (stale !== undefined) return stale;
        throw error;
      }
    } finally {
      pending.delete(key);
    }
  }

  return {
    /** Devuelve el valor guardado o lo pide con loader. */
    get(key: string, loader: () => Promise<T>): Promise<T> {
      const cached = entries.get(key);
      if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.value);

      const inFlight = pending.get(key);
      if (inFlight) return inFlight;

      const request = load(key, loader);
      pending.set(key, request);
      return request;
    },

    /** Pide el valor a la fuente aunque el guardado siga fresco, y lo guarda. Si la fuente falla, tira el error. */
    async refresh(key: string, loader: () => Promise<T>): Promise<T> {
      const value = await loader();
      remember(key, value);
      await writePersisted(key, value);
      return value;
    },
  };
}
