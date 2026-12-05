import { useEffect } from 'react'
import { type Path, useSearchParams } from 'react-router'
import { chatOpened } from '@/app/chatSlice'
import { useAppDispatch } from '@/app/hooks'

// Quien toca "Ingresar" en el chat vuelve a su pantalla con el chat abierto. El pedido viaja en la
// URL de vuelta y no en Redux porque el ingreso con Google recarga la página y el estado se pierde.
// Si la persona no termina de ingresar, el parámetro nunca aparece y el chat no se abre más tarde.
const OPEN_ASSISTANT_PARAM = 'asistente'
const OPEN_ASSISTANT_VALUE = 'abierto'

/** La misma ruta, con el pedido de abrir el asistente al llegar. */
export function withAssistantOpen({ pathname, search, hash }: Path): Path {
  const params = new URLSearchParams(search)
  params.set(OPEN_ASSISTANT_PARAM, OPEN_ASSISTANT_VALUE)
  return { pathname, search: `?${params}`, hash }
}

/** Abre el asistente si la URL lo pide y saca el parámetro, para que no vuelva a abrirse al recargar. */
export function useOpenAssistantFromUrl(isSessionLoading: boolean) {
  const dispatch = useAppDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const shouldOpen = searchParams.has(OPEN_ASSISTANT_PARAM)

  useEffect(() => {
    // Se espera a la sesión: si no, al volver de Google se vería un instante la invitación a ingresar.
    if (!shouldOpen || isSessionLoading) return
    dispatch(chatOpened())
    setSearchParams(
      (params) => {
        params.delete(OPEN_ASSISTANT_PARAM)
        return params
      },
      { replace: true },
    )
  }, [shouldOpen, isSessionLoading, dispatch, setSearchParams])
}
