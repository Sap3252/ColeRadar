import type { Arrival, Coordinates, Line, LineRoute, RouteStop, Stop } from '@coleradar/shared';
import { createCache } from '../../utils/cache.js';
import { HttpError } from '../../utils/HttpError.js';
import {
  fetchArrivals,
  fetchLineDetail,
  fetchLines,
  fetchStopDetail,
  type RawArrivals,
  type RawLine,
  type RawLineDetail,
  type RawStop,
} from './municipalApi.js';
import { buildRouteLegs } from './routeDirections.js';
import { createMongoStore } from './transitCacheStore.js';

// RNF-11: líneas, paradas y recorridos casi no cambian; los arribos, sí.
// La API municipal no les responde a los servidores en la nube (Render, Vercel), así que en producción
// los datos fijos salen de la copia en Mongo que hace npm run sync:transit desde una PC en Argentina.
// Se consideran vigentes 30 días para no esperar en cada pedido a una API que no va a contestar.
const STATIC_DATA_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const ARRIVALS_TTL_MS = 30_000;
const MINUTE_MS = 60_000;
const ALL_LINES_KEY = 'all';
/** Líneas que se piden a la vez al sincronizar, para no saturar la API municipal. */
const SYNC_LINES_AT_ONCE = 4;
/** Paradas que se guardan a la vez en Mongo al sincronizar. */
const SYNC_STOPS_AT_ONCE = 25;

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
const stopsCache = createCache<Stop | null>({
  ttlMs: STATIC_DATA_TTL_MS,
  maxEntries: 10_000,
  persistentStore: createMongoStore('stop'),
});
// Los arribos no: un "llega en 3 minutos" viejo confunde más de lo que ayuda.
const arrivalsCache = createCache<Arrival[]>({ ttlMs: ARRIVALS_TTL_MS, maxEntries: 2_000 });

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

/**
 * La API marca todos los arribos como "Actualizado", así que eso no alcanza para saber si son en
 * tiempo real. Un desvío horario de exactamente 0 indica que no hay seguimiento de la unidad y se
 * muestra el horario programado.
 */
function toArrivals(raw: RawArrivals, now: number): Arrival[] {
  return raw
    .flatMap(({ linea, arribos }) =>
      arribos.map(({ arriboEnMinutos, tipo, desvioHorario }) => ({
        line: linea.nombre,
        minutes: arriboEnMinutos,
        arrivalTime: new Date(now + arriboEnMinutos * MINUTE_MS).toISOString(),
        source: tipo === 'Actualizado' && desvioHorario ? ('realtime' as const) : ('scheduled' as const),
        delaySeconds: desvioHorario,
      })),
    )
    .sort((a, b) => a.minutes - b.minutes);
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

export async function listLines(): Promise<Line[]> {
  return linesCache.get(ALL_LINES_KEY, loadLines);
}

/** Recorrido de ida y de vuelta de una línea, con sus paradas en el orden en que pasa el colectivo. */
export async function getLineRoute(lineId: string): Promise<LineRoute> {
  const notFoundMessage = 'Línea no encontrada';
  ensureNumericId(lineId, notFoundMessage);

  const route = await routesCache.get(lineId, () => loadLineRoute(lineId));
  if (!route) throw new HttpError(404, notFoundMessage);
  return route;
}

export async function getStop(stopId: string): Promise<Stop> {
  const notFoundMessage = 'Parada no encontrada';
  ensureNumericId(stopId, notFoundMessage);

  const stop = await stopsCache.get(stopId, () => loadStop(stopId));
  if (!stop) throw new HttpError(404, notFoundMessage);
  return stop;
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

  const stops = collectStops(routes);
  await runInBatches(stops, SYNC_STOPS_AT_ONCE, (stop) => stopsCache.refresh(stop.id, async () => stop));
  report(`Paradas: ${stops.length}`);
}

/** Próximos arribos de una parada, del más cercano al más lejano. */
export async function getStopArrivals(stopId: string): Promise<Arrival[]> {
  // La API devuelve [] tanto si la parada no tiene arribos como si no existe: se confirma antes.
  await getStop(stopId);
  return arrivalsCache.get(stopId, async () => toArrivals(await fetchArrivals(stopId), Date.now()));
}
