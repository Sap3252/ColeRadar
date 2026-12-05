/*
 * Las pantallas con mapa se bajan recién cuando se abren, en un archivo cuyo nombre cambia en cada versión
 * (PlacesMap-D4Tt0Gah.js). Si se publica una versión nueva con la página ya abierta, el archivo de la versión
 * vieja deja de existir y la pantalla falla con "Failed to fetch dynamically imported module". Recargar trae
 * la versión nueva, así que se recarga sola.
 */

const LAST_RELOAD_KEY = 'coleradar:reloadedForNewVersionAt'
/** Si vuelve a fallar enseguida de recargar, no es una versión nueva: se muestra el error en vez de recargar sin fin. */
const MIN_TIME_BETWEEN_RELOADS_MS = 10_000

function readLastReload(): number {
  try {
    return Number(sessionStorage.getItem(LAST_RELOAD_KEY)) || 0
  } catch {
    // Sin acceso al almacenamiento (por ejemplo, en una ventana privada) se toma como que nunca recargó.
    return 0
  }
}

function saveLastReload(time: number) {
  try {
    sessionStorage.setItem(LAST_RELOAD_KEY, String(time))
  } catch {
    // Sin almacenamiento, el límite de recargas no se puede guardar; la recarga sigue igual.
  }
}

/** Recarga la página una vez cuando falla la descarga de una pantalla porque se publicó una versión nueva. */
export function reloadOnNewVersion() {
  window.addEventListener('vite:preloadError', () => {
    const now = Date.now()
    if (now - readLastReload() < MIN_TIME_BETWEEN_RELOADS_MS) return
    // No se llama a event.preventDefault(): Vite haría que el import devuelva undefined y la pantalla fallaría
    // con un error confuso ("Cannot read properties of undefined"). Así falla con el error real y, mientras
    // la página se recarga, se ve RouteErrorPage.
    saveLastReload(now)
    window.location.reload()
  })
}
