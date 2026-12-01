import {
  projectOntoPath,
  type Coordinates,
  type LineRouteLeg,
  type PathProjection,
  type RouteDirection,
  type RouteStop,
} from '@coleradar/shared';

// La API municipal da las paradas de una línea mezcladas, sin decir si son de ida o de vuelta ni en
// qué orden pasa el colectivo. Acá se deduce con dos reglas:
// 1. Una parada pegada a un solo recorrido es de ese recorrido.
// 2. Si está pegada a los dos (ida y vuelta por la misma avenida), es del recorrido que la deja a su
//    derecha: en Argentina se circula por la derecha y la parada está en la vereda de ese lado.
// Después se ordenan según a cuántos metros del inicio del recorrido quedan.

/** Hasta esta distancia, una parada se considera sobre el recorrido. */
const NEAR_ROUTE_METERS = 25;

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
