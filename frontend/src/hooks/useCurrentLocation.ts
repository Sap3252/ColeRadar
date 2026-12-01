import { coordinatesSchema, type Coordinates } from '@coleradar/shared'
import { useState } from 'react'

const LOCATION_TIMEOUT_MS = 10_000
// Una ubicación de hace un minuto sigue sirviendo y evita esperar al GPS.
const LOCATION_MAX_AGE_MS = 60_000
const DEFAULT_ALTERNATIVE = 'Escribí una dirección.'

/**
 * Mensajes de error según el código de GeolocationPositionError (1 sin permiso, 2 sin señal, 3 se
 * agotó el tiempo). alternative es lo que puede hacer el usuario en su lugar, según la pantalla.
 */
function getLocationErrors(alternative: string): Record<number, string> {
  return {
    1: `No nos diste permiso para ver tu ubicación. Podés habilitarlo en el navegador. ${alternative}`,
    2: `No pudimos saber dónde estás. ${alternative}`,
    3: `Tardamos demasiado en encontrar tu ubicación. Probá de nuevo. ${alternative}`,
  }
}

/**
 * Pide la ubicación del navegador (con permiso del usuario) y la acepta solo si está en Rosario.
 * alternative completa los mensajes de error con lo que puede hacer el usuario en esa pantalla.
 */
export function useCurrentLocation(alternative = DEFAULT_ALTERNATIVE) {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const locationErrors = getLocationErrors(alternative)

  const locate = (onLocated: (location: Coordinates) => void) => {
    if (!('geolocation' in navigator)) {
      setError(`Tu navegador no permite compartir la ubicación. ${alternative}`)
      return
    }

    setIsLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false)
        const location = { lat: coords.latitude, lng: coords.longitude }
        if (coordinatesSchema.safeParse(location).success) onLocated(location)
        else setError(`Tu ubicación está fuera de Rosario. ${alternative}`)
      },
      (positionError) => {
        setIsLocating(false)
        setError(locationErrors[positionError.code] ?? locationErrors[2])
      },
      { enableHighAccuracy: true, timeout: LOCATION_TIMEOUT_MS, maximumAge: LOCATION_MAX_AGE_MS },
    )
  }

  return { locate, isLocating, error }
}
