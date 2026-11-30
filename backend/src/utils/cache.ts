interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

interface CacheOptions {
  /** Cuánto tiempo se considera fresco un valor. */
  ttlMs: number;
  /** Máximo de valores guardados: al pasarlo se descarta el más viejo. */
  maxEntries: number;
}

/**
 * Caché en memoria para no saturar una fuente externa. Tres reglas:
 * - Mientras un valor está fresco, se devuelve sin consultar la fuente.
 * - Si varios pedidos piden lo mismo a la vez, se hace una sola consulta y todos esperan esa.
 * - Si la fuente falla, se devuelve el último valor conocido aunque esté vencido; si no hay
 *   ninguno, se propaga el error.
 */
export function createCache<T>({ ttlMs, maxEntries }: CacheOptions) {
  const entries = new Map<string, CacheEntry<T>>();
  const pending = new Map<string, Promise<T>>();

  function store(key: string, value: T) {
    // Se borra y se vuelve a insertar para que quede al final: el Map conserva el orden de inserción.
    entries.delete(key);
    entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    if (entries.size > maxEntries) {
      const oldestKey = entries.keys().next().value;
      if (oldestKey !== undefined) entries.delete(oldestKey);
    }
  }

  async function load(key: string, loader: () => Promise<T>): Promise<T> {
    try {
      const value = await loader();
      store(key, value);
      return value;
    } catch (error) {
      const stale = entries.get(key);
      if (stale) return stale.value;
      throw error;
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
  };
}
