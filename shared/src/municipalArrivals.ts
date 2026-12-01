import { z } from 'zod'
import type { Arrival } from './transit.js'

// La API municipal no les responde a los servidores en la nube (Render, Vercel), pero sí a los
// navegadores de Argentina y permite pedidos desde otras páginas (Access-Control-Allow-Origin: *).
// Por eso los arribos, que cambian cada pocos segundos, los pide el navegador directo.

/** Dirección de la API interna de la Municipalidad, la misma que usa ¿Cuándo llega? */
export const MUNICIPAL_API_BASE_URL = 'https://ws.rosario.gob.ar/ubicaciones/public'

const MINUTE_MS = 60_000

/** Dirección de los próximos arribos de una parada. */
export const getMunicipalArrivalsUrl = (stopId: string) =>
  `${MUNICIPAL_API_BASE_URL}/cuandollega?parada=${encodeURIComponent(stopId)}`

/** Respuesta cruda de /cuandollega: los arribos agrupados por línea. */
export const rawArrivalsSchema = z.array(
  z.object({
    linea: z.object({ nombre: z.string() }),
    arribos: z.array(
      z.object({
        arriboEnMinutos: z.number(),
        tipo: z.string(),
        // Llega como texto ("-203"): segundos de adelanto o atraso respecto del horario.
        desvioHorario: z.coerce.number().optional(),
      }),
    ),
  }),
)

export type RawArrivals = z.infer<typeof rawArrivalsSchema>

/**
 * Pasa los arribos al formato de la app, del más cercano al más lejano. La API marca todos como
 * "Actualizado", así que eso no alcanza para saber si son en tiempo real: un desvío horario de
 * exactamente 0 indica que no hay seguimiento de la unidad y es el horario programado.
 */
export function toArrivals(raw: RawArrivals, now: number): Arrival[] {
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
    .sort((a, b) => a.minutes - b.minutes)
}
