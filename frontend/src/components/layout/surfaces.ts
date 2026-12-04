/**
 * Bloque blanco sobre el fondo gris de la página. En modo oscuro lleva borde, porque ahí la diferencia
 * con el fondo es chica.
 */
export const SURFACE = 'rounded-xl bg-card dark:border'

/** Lista dentro de un bloque, con una línea entre filas. */
export const SURFACE_LIST = `${SURFACE} divide-y overflow-hidden`

/**
 * Fondo asfalto del encabezado, la bienvenida del inicio y el panel del próximo colectivo. Sobre este
 * fondo el anillo de foco pasa a ámbar, porque el azul no se distingue.
 */
export const ASPHALT_SURFACE = 'bg-asphalt text-asphalt-foreground [--ring:var(--signal)]'
