import type { Coordinates, LineRouteLeg, RouteDirection, RouteStop } from '@coleradar/shared';

// La API municipal da las paradas de una línea mezcladas, sin decir si son de ida o de vuelta ni en
// qué orden pasa el colectivo. Acá se deduce con dos reglas:
// 1. Una parada pegada a un solo recorrido es de ese recorrido.
// 2. Si está pegada a los dos (ida y vuelta por la misma avenida), es del recorrido que la deja a su
//    derecha: en Argentina se circula por la derecha y la parada está en la vereda de ese lado.
// Después se ordenan según a cuántos metros del inicio del recorrido quedan.

/** Hasta esta distancia, una parada se considera sobre el recorrido. */
const NEAR_ROUTE_METERS = 25;
const EARTH_RADIUS_METERS = 6_371_000;
const ROSARIO_LATITUDE = -32.95;
const METERS_PER_DEGREE = (Math.PI / 180) * EARTH_RADIUS_METERS;
const METERS_PER_DEGREE_LNG = METERS_PER_DEGREE * Math.cos((ROSARIO_LATITUDE * Math.PI) / 180);

type Point = [x: number, y: number];

interface PathProjection {
  /** Distancia de la parada al recorrido. */
  distanceMeters: number;
  /** Metros desde el inicio del recorrido hasta el punto más cercano a la parada. */
  positionMeters: number;
  /** Si la parada queda a la derecha del sentido de marcha. */
  isOnRightSide: boolean;
}

/** Plano en metros alrededor de Rosario: a escala de una ciudad, la curvatura de la Tierra no importa. */
const toMeters = ({ lat, lng }: Coordinates): Point => [lng * METERS_PER_DEGREE_LNG, lat * METERS_PER_DEGREE];

function projectOntoPath(location: Coordinates, path: Coordinates[]): PathProjection {
  const [px, py] = toMeters(location);
  let best: PathProjection = { distanceMeters: Infinity, positionMeters: 0, isOnRightSide: false };
  let traveledMeters = 0;

  for (let i = 0; i < path.length - 1; i++) {
    const [ax, ay] = toMeters(path[i]);
    const [bx, by] = toMeters(path[i + 1]);
    const dx = bx - ax;
    const dy = by - ay;
    const segmentLength = Math.hypot(dx, dy);
    if (segmentLength === 0) continue;

    // Punto del tramo más cercano a la parada (t va de 0 = inicio del tramo a 1 = final).
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / segmentLength ** 2));
    const distance = Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    if (distance < best.distanceMeters) {
      // Producto vectorial: negativo si la parada queda a la derecha del sentido del tramo.
      const cross = dx * (py - ay) - dy * (px - ax);
      best = { distanceMeters: distance, positionMeters: traveledMeters + t * segmentLength, isOnRightSide: cross < 0 };
    }
    traveledMeters += segmentLength;
  }
  return best;
}

/** En qué recorridos va la parada: uno solo, o los dos si no se puede decidir (por ejemplo, en una cabecera). */
function chooseDirections(outbound: PathProjection, inbound: PathProjection): RouteDirection[] {
  const isNearOutbound = outbound.distanceMeters <= NEAR_ROUTE_METERS;
  const isNearInbound = inbound.distanceMeters <= NEAR_ROUTE_METERS;

  if (isNearOutbound && !isNearInbound) return ['outbound'];
  if (isNearInbound && !isNearOutbound) return ['inbound'];
  if (!isNearOutbound && !isNearInbound) {
    return [outbound.distanceMeters <= inbound.distanceMeters ? 'outbound' : 'inbound'];
  }
  if (outbound.isOnRightSide && !inbound.isOnRightSide) return ['outbound'];
  if (inbound.isOnRightSide && !outbound.isOnRightSide) return ['inbound'];
  return ['outbound', 'inbound'];
}

/** Arma la ida y la vuelta con sus paradas en el orden en que pasa el colectivo. */
export function buildRouteLegs(
  stops: RouteStop[],
  paths: Record<RouteDirection, Coordinates[]>,
): LineRouteLeg[] {
  const directions = (Object.keys(paths) as RouteDirection[]).filter((direction) => paths[direction].length > 1);
  const placed = new Map<RouteDirection, { stop: RouteStop; positionMeters: number }[]>(
    directions.map((direction) => [direction, []]),
  );

  for (const stop of stops) {
    const projections = new Map(directions.map((direction) => [direction, projectOntoPath(stop.location, paths[direction])]));
    const outbound = projections.get('outbound');
    const inbound = projections.get('inbound');
    // Una línea con un solo recorrido (por ejemplo, circular) lleva todas sus paradas en ese.
    const chosen = outbound && inbound ? chooseDirections(outbound, inbound) : directions;

    for (const direction of chosen) {
      placed.get(direction)?.push({ stop, positionMeters: projections.get(direction)?.positionMeters ?? 0 });
    }
  }

  return directions.map((direction) => ({
    direction,
    path: paths[direction],
    stops: (placed.get(direction) ?? [])
      .sort((a, b) => a.positionMeters - b.positionMeters)
      .map(({ stop }) => stop),
  }));
}
