import type { PossibleDetour } from '@coleradar/shared'
import { env } from '@/config/env'

/**
 * Líneas de la parada marcadas como posible desvío (RF-20), para el asistente. Si el backend no responde
 * (por ejemplo, está despertando), se sigue sin las marcas: los arribos de la Municipalidad importan más.
 */
export async function fetchPossibleDetours(stopId: string): Promise<PossibleDetour[]> {
  try {
    const response = await fetch(`${env.apiUrl}/api/transit/stops/${encodeURIComponent(stopId)}/reports`)
    return response.ok ? await response.json() : []
  } catch {
    return []
  }
}
