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
const DAY_MS = 24 * 60 * 60 * 1000;
const ARRIVALS_TTL_MS = 30_000;
const MINUTE_MS = 60_000;
const ALL_LINES_KEY = 'all';

// Los ids de la API municipal son números: cualquier otra cosa no existe y no vale la pena consultarla.
const NUMERIC_ID = /^\d+$/;

// Líneas, recorridos y paradas también se guardan en Mongo: si el servidor se reinicia (Render lo
// duerme) y la API municipal está caída, se sigue mostrando el último dato bueno.
const linesCache = createCache<Line[]>({
  ttlMs: DAY_MS,
  maxEntries: 1,
  persistentStore: createMongoStore('lines'),
});
const routesCache = createCache<LineRoute | null>({
  ttlMs: DAY_MS,
  maxEntries: 100,
  persistentStore: createMongoStore('route'),
});
const stopsCache = createCache<Stop | null>({
  ttlMs: DAY_MS,
  maxEntries: 5_000,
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

export async function listLines(): Promise<Line[]> {
  return linesCache.get(ALL_LINES_KEY, async () => (await fetchLines()).map(toLine));
}

/** Recorrido de ida y de vuelta de una línea, con sus paradas en el orden en que pasa el colectivo. */
export async function getLineRoute(lineId: string): Promise<LineRoute> {
  const notFoundMessage = 'Línea no encontrada';
  ensureNumericId(lineId, notFoundMessage);

  const route = await routesCache.get(lineId, async () => {
    const raw = await fetchLineDetail(lineId);
    return raw ? toLineRoute(raw) : null;
  });
  if (!route) throw new HttpError(404, notFoundMessage);
  return route;
}

export async function getStop(stopId: string): Promise<Stop> {
  const notFoundMessage = 'Parada no encontrada';
  ensureNumericId(stopId, notFoundMessage);

  const stop = await stopsCache.get(stopId, async () => {
    const raw = await fetchStopDetail(stopId);
    return raw ? { ...toRouteStop(raw), lines: raw.lineas.map(({ nombre }) => nombre) } : null;
  });
  if (!stop) throw new HttpError(404, notFoundMessage);
  return stop;
}

/** Próximos arribos de una parada, del más cercano al más lejano. */
export async function getStopArrivals(stopId: string): Promise<Arrival[]> {
  // La API devuelve [] tanto si la parada no tiene arribos como si no existe: se confirma antes.
  await getStop(stopId);
  return arrivalsCache.get(stopId, async () => toArrivals(await fetchArrivals(stopId), Date.now()));
}
