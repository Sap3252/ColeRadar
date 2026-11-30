import { useState } from 'react'
import { authClient } from '@/services/authClient'

export function useAuthSession() {
  const { data: session, isPending } = authClient.useSession()
  const [hasLoaded, setHasLoaded] = useState(!isPending)

  // Better Auth vuelve a pedir la sesión cada vez que se vuelve a la pestaña y, si no hay nadie
  // logueado, la marca otra vez como pendiente. Solo la primera carga cuenta como "cargando": si
  // las siguientes también lo hicieran, las rutas reemplazarían la pantalla por el indicador de
  // carga y, por ejemplo, el formulario de login se volvería a armar vacío.
  if (!isPending && !hasLoaded) setHasLoaded(true)

  return { session, isLoading: isPending && !hasLoaded }
}
