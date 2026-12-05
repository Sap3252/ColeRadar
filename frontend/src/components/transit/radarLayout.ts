/**
 * Columnas del radar: el cartel de la línea (76 px, lo que mide el LineBadge md), el riel y los minutos
 * (56 px). La escala y todas las filas usan la misma grilla, para que los puntos coincidan con la escala.
 */
export const RADAR_GRID = 'grid grid-cols-[4.75rem_1fr_3.5rem] gap-x-3'

/** Las filas llegan hasta el borde del radar, para que el fondo al pasar el mouse lo ocupe entero. */
export const RADAR_ROW = '-mx-4 px-4 pt-2.25 pb-2'

/** A partir de estos minutos el colectivo queda al final del riel. */
export const RADAR_RANGE_MINUTES = 20
