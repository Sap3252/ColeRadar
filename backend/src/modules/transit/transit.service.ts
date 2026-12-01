import type { Coordinates, Line, LineRoute, NearbyStop, RouteStop, Stop } from '@coleradar/shared';
import { createCache } from '../../utils/cache.js';
import { distanceInMeters } from '../../utils/geo.js';
import { HttpError } from '../../utils/HttpError.js';
import {
  fetchLineDetail,
  fetchLines,
  fetchStopDetail,
  type RawLine,
  type RawLineDetail,
  type RawStop,
} from './municipalApi.js';
import { buildRouteLegs } from './routeDirections.js';
import { createMongoStore } from './transitCacheStore.js';

// RNF-11: líneas, paradas y recorridos casi no cambian. Los arribos, que sí cambian, los pide el
// navegador directo a la Municipalidad (ver municipalArrivals en shared).
// La API municipal no les responde a los servidores en la nube (Render, Vercel), así que en producción
// los datos fijos salen de la copia en Mongo que hace npm run sync:transit desde una PC en Argentina.
// Se consideran vigentes 30 días para no esperar en cada pedido a una API que no va a contestar.
const STATIC_DATA_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const ALL_LINES_KEY = 'all';
const ALL_STOPS_KEY = 'all';
/** Líneas que se piden a la vez al sincronizar, para no saturar la API municipal. */
const SYNC_LINES_AT_ONCE = 4;
/** Cuántas paradas cercanas se devuelven como máximo. */
const NEARBY_STOPS_LIMIT = 10;

const LINE_NOT_FOUND = 'Línea no encontrada';
const STOP_NOT_FOUND = 'Parada no encontrada';

// Los ids de la API municipal son números: cualquier otra cosa no existe y no vale la pena consultarla.
const NUMERIC_ID = /^\d+$/;

// Líneas, recorridos y paradas también se guardan en Mongo: sobreviven a los reinicios del servidor
// (Render lo duerme) y se siguen mostrando aunque la API municipal no responda.
const linesCache = createCache<Line[]>({
  ttlMs: STATIC_DATA_TTL_MS,
  maxEntries: 1,
  persistentStore: createMongoStore('lines'),
});
const routesCache = createCache<LineRoute | null>({
  ttlMs: STATIC_DATA_TTL_MS,
  maxEntries: 100,
  persistentStore: createMongoStore('route'),
});
// Solo se usa si nunca se sincronizó (por ejemplo, en una PC recién clonada): pide parada por parada.
const stopsCache = createCache<Stop | null>({ ttlMs: STATIC_DATA_TTL_MS, maxEntries: 1_000 });
/** Todas las paradas, con las líneas que pasan por cada una. Solo la arma npm run sync:transit. */
const allStopsCache = createCache<Stop[]>({
  ttlMs: STATIC_DATA_TTL_MS,
  maxEntries: 1,
  persistentStore: createMongoStore('stops'),
});

export const toLine = ({ id, nombreEmpresa, nombre, color }: RawLine): Line => ({
  id,
  company: nombreEmpresa,
  name: nombre,
  color,
});

const toRouteStop = ({ id, nombre, descripcion, latitud, longitud }: RawStop): RouteStop => ({
  id,
  name: nombre,
  description: descripcion || undefined,
  location: { lat: latitud, lng: longitud },
});

/** La API da los recorridos en GeoJSON, con puntos [longitud, latitud] y a veces partidos en tramos. */
const toPath = (path: RawLineDetail['geojsonIda']): Coordinates[] =>
  path?.coordinates.flat().map(([lng, lat]) => ({ lat, lng })) ?? [];

function toLineRoute(raw: RawLineDetail): LineRoute {
  const paths = { outbound: toPath(raw.geojsonIda), inbound: toPath(raw.geojsonVuelta) };
  return { line: toLine(raw), legs: buildRouteLegs(raw.paradas.map(toRouteStop), paths) };
}

function ensureNumericId(id: string, notFoundMessage: string) {
  if (!NUMERIC_ID.test(id)) throw new HttpError(404, notFoundMessage);
}

// Cómo se trae cada dato de la API municipal. Los usan los pedidos normales y la sincronización.
const loadLines = async () => (await fetchLines()).map(toLine);

async function loadLineRoute(lineId: string): Promise<LineRoute | null> {
  const raw = await fetchLineDetail(lineId);
  return raw ? toLineRoute(raw) : null;
}

async function loadStop(stopId: string): Promise<Stop | null> {
  const raw = await fetchStopDetail(stopId);
  return raw ? { ...toRouteStop(raw), lines: raw.lineas.map(({ nombre }) => nombre) } : null;
}

/**
 * Paradas copiadas por la sincronización, o null si nunca se sincronizó. Esta lista solo la arma
 * npm run sync:transit: si no está (o Mongo no responde), se sigue con el camino de la API.
 */
async function findSyncedStops(): Promise<Stop[] | null> {
  try {
    return await allStopsCache.get(ALL_STOPS_KEY, () => Promise.reject(new Error('Sin sincronizar')));
  } catch {
    return null;
  }
}

export async function listLines(): Promise<Line[]> {
  return linesCache.get(ALL_LINES_KEY, loadLines);
}

/** Recorrido de ida y de vuelta de una línea, con sus paradas en el orden en que pasa el colectivo. */
export async function getLineRoute(lineId: string): Promise<LineRoute> {
  ensureNumericId(lineId, LINE_NOT_FOUND);
  // Si no está en la lista de líneas, no existe: se responde enseguida sin consultar la API.
  const lines = await listLines();
  if (!lines.some(({ id }) => id === lineId)) throw new HttpError(404, LINE_NOT_FOUND);

  const route = await routesCache.get(lineId, () => loadLineRoute(lineId));
  if (!route) throw new HttpError(404, LINE_NOT_FOUND);
  return route;
}

export async function getStop(stopId: string): Promise<Stop> {
  ensureNumericId(stopId, STOP_NOT_FOUND);

  // Con la copia de la sincronización, la parada sale de ahí; si no figura, no existe.
  const syncedStops = await findSyncedStops();
  const stop = syncedStops
    ? syncedStops.find(({ id }) => id === stopId)
    : await stopsCache.get(stopId, () => loadStop(stopId));
  if (!stop) throw new HttpError(404, STOP_NOT_FOUND);
  return stop;
}

/** RF-04: paradas a menos de radiusMeters del punto, de la más cercana a la más lejana. */
export async function findNearbyStops(location: Coordinates, radiusMeters: number): Promise<NearbyStop[]> {
  // Sin la copia no hay forma de buscar: la API municipal solo acepta coordenadas en otro sistema.
  const stops = await findSyncedStops();
  if (!stops) throw new HttpError(503, 'Todavía no están cargadas las paradas. Probá de nuevo más tarde.');

  return stops
    .map((stop) => ({ ...stop, distanceMeters: Math.round(distanceInMeters(location, stop.location)) }))
    .filter(({ distanceMeters }) => distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .slice(0, NEARBY_STOPS_LIMIT);
}

/** Corre tarea sobre cada elemento, de a tantos por vez. */
async function runInBatches<T>(items: T[], batchSize: number, task: (item: T) => Promise<unknown>) {
  for (let start = 0; start < items.length; start += batchSize) {
    await Promise.all(items.slice(start, start + batchSize).map(task));
  }
}

/** Arma cada parada con las líneas que pasan por ella, a partir de los recorridos. */
function collectStops(routes: LineRoute[]): Stop[] {
  const stops = new Map<string, Stop>();
  for (const { line, legs } of routes) {
    for (const stop of legs.flatMap((leg) => leg.stops)) {
      const known = stops.get(stop.id) ?? { ...stop, lines: [] };
      if (!known.lines.includes(line.name)) known.lines.push(line.name);
      stops.set(stop.id, known);
    }
  }
  return [...stops.values()];
}

/**
 * Vuelve a copiar a Mongo las líneas, los recorridos y las paradas. Se corre con npm run sync:transit
 * desde una PC en Argentina, porque la API municipal no les responde a los servidores en la nube.
 * Las paradas se arman con los recorridos: así no hace falta pedir miles de paradas una por una.
 */
export async function syncStaticTransitData(report: (message: string) => void): Promise<void> {
  const lines = await linesCache.refresh(ALL_LINES_KEY, loadLines);
  report(`Líneas: ${lines.length}`);

  const routes: LineRoute[] = [];
  await runInBatches(lines, SYNC_LINES_AT_ONCE, async (line) => {
    const route = await routesCache.refresh(line.id, () => loadLineRoute(line.id));
    if (route) routes.push(route);
  });
  report(`Recorridos: ${routes.length}`);

  const stops = await allStopsCache.refresh(ALL_STOPS_KEY, async () => collectStops(routes));
  report(`Paradas: ${stops.length}`);
}
