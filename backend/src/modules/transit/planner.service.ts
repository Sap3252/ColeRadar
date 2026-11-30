import {
  coordinatesSchema,
  type Coordinates,
  type GeocodedLocation,
  type TripLeg,
  type TripMode,
  type TripOption,
  type TripPoint,
  type TripQuery,
} from '@coleradar/shared';
import { createCache } from '../../utils/cache.js';
import {
  convertToLatLng,
  fetchTripPlan,
  searchLocations,
  type RawTrip,
  type RawTripLeg,
  type RawTripPoint,
} from './plannerApi.js';
import { toLine } from './transit.service.js';

const DAY_MS = 24 * 60 * 60 * 1000;
// Los viajes dependen de los horarios: se guardan poco, solo para no repetir la consulta al reintentar.
const TRIP_TTL_MS = 5 * 60 * 1000;
// Cada resultado necesita otra consulta para convertir sus coordenadas: se limitan.
const MAX_GEOCODE_RESULTS = 5;
// Cuatro decimales son unos 10 metros: dos pedidos desde casi el mismo punto comparten caché.
const CACHE_KEY_DECIMALS = 4;
// Rosario no tiene horario de verano.
const ROSARIO_UTC_OFFSET = '-03:00';

const LEG_MODES: Record<RawTripLeg['properties']['modo'], TripMode> = { 1: 'bus', 2: 'walk', 3: 'bike' };

const geocodeCache = createCache<GeocodedLocation[]>({ ttlMs: DAY_MS, maxEntries: 1_000 });
const tripsCache = createCache<TripOption[]>({ ttlMs: TRIP_TTL_MS, maxEntries: 500 });

const toCoordinates = ([lng, lat]: [number, number]): Coordinates => ({ lat, lng });

/** "2026-11-30 19:05:20" (hora de Rosario) a ISO 8601. */
const toIsoDate = (localDateTime: string) =>
  new Date(`${localDateTime.replace(' ', 'T')}${ROSARIO_UTC_OFFSET}`).toISOString();

const toTripPoint = ({ coordinates, properties }: RawTripPoint): TripPoint => ({
  name: properties.nombre,
  stopId: properties.parada,
  location: toCoordinates(coordinates),
});

function toTripLeg({ geometry, properties }: RawTripLeg): TripLeg {
  return {
    mode: LEG_MODES[properties.modo],
    from: toTripPoint(properties.desde),
    to: toTripPoint(properties.hasta),
    instructions: properties.guia,
    distanceMeters: Math.round(properties.distancia),
    durationSeconds: properties.duracion,
    line: properties.linea && toLine(properties.linea),
    path: geometry.coordinates.map(toCoordinates),
  };
}

function toTripOption(raw: RawTrip): TripOption {
  const legs = raw.tramos.features.map(toTripLeg);
  return {
    lines: legs.flatMap(({ line }) => (line ? [line.name] : [])),
    durationSeconds: raw.duracion,
    distanceMeters: Math.round(raw.distanciaTotal),
    walkingMeters: Math.round(raw.distanciaCaminata),
    transfers: raw.cantidadTransbordos,
    departureTime: toIsoDate(raw.inicio),
    arrivalTime: toIsoDate(raw.fin),
    legs,
  };
}

const toCacheKey = ({ lat, lng }: Coordinates) =>
  `${lat.toFixed(CACHE_KEY_DECIMALS)},${lng.toFixed(CACHE_KEY_DECIMALS)}`;

const isInsideRosario = (location: Coordinates) => coordinatesSchema.safeParse(location).success;

/**
 * Convierte lo que escribe el usuario en lugares con coordenadas. Solo devuelve los que están dentro
 * de Rosario, así cualquiera sirve como origen o destino de un viaje.
 */
export async function geocodeAddress(text: string): Promise<GeocodedLocation[]> {
  const term = text.trim().toLowerCase();
  return geocodeCache.get(term, async () => {
    const found = (await searchLocations(term)).slice(0, MAX_GEOCODE_RESULTS);
    const located = await Promise.all(
      found.map(async ({ name, x, y }) => {
        const location = await convertToLatLng(x, y);
        return location && isInsideRosario(location) ? [{ name, location }] : [];
      }),
    );
    return located.flat();
  });
}

/** Formas de ir de un punto a otro, de la más rápida a la más lenta. Puede no haber ninguna. */
export async function planTrip({ from, to, mode }: TripQuery): Promise<TripOption[]> {
  const key = `${mode}:${toCacheKey(from)}>${toCacheKey(to)}`;
  return tripsCache.get(key, async () => (await fetchTripPlan(from, to, mode)).map(toTripOption));
}
