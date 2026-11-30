import { coordinatesSchema, type Coordinates } from '@coleradar/shared'
import { useState } from 'react'

const LOCATION_TIMEOUT_MS = 10_000
// Una ubicación de hace un minuto sigue sirviendo y evita esperar al GPS.
const LOCATION_MAX_AGE_MS = 60_000

// Los códigos de GeolocationPositionError: 1 sin permiso, 2 sin señal, 3 se agotó el tiempo.
const LOCATION_ERRORS: Record<number, string> = {
  1: 'No nos diste permiso para ver tu ubicación. Podés habilitarlo en el navegador o escribir una dirección.',
  2: 'No pudimos saber dónde estás. Escribí una dirección.',
  3: 'Tardamos demasiado en encontrar tu ubicación. Probá de nuevo o escribí una dirección.',
}
const UNSUPPORTED_MESSAGE = 'Tu navegador no permite compartir la ubicación. Escribí una dirección.'
const OUTSIDE_ROSARIO_MESSAGE = 'Tu ubicación está fuera de Rosario. Escribí una dirección.'

/** Pide la ubicación del navegador (con permiso del usuario) y la acepta solo si está en Rosario. */
export function useCurrentLocation() {
  const [isLocating, setIsLocating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const locate = (onLocated: (location: Coordinates) => void) => {
    if (!('geolocation' in navigator)) {
      setError(UNSUPPORTED_MESSAGE)
      return
    }

    setIsLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false)
        const location = { lat: coords.latitude, lng: coords.longitude }
        if (coordinatesSchema.safeParse(location).success) onLocated(location)
        else setError(OUTSIDE_ROSARIO_MESSAGE)
      },
      (positionError) => {
        setIsLocating(false)
        setError(LOCATION_ERRORS[positionError.code] ?? LOCATION_ERRORS[2])
      },
      { enableHighAccuracy: true, timeout: LOCATION_TIMEOUT_MS, maximumAge: LOCATION_MAX_AGE_MS },
    )
  }

  return { locate, isLocating, error }
}
