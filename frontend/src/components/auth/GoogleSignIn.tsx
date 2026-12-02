import { useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { FormErrorAlert } from '@/components/feedback/FormErrorAlert'
import { Button } from '@/components/ui/button'
import { FieldGroup, FieldSeparator } from '@/components/ui/field'
import { getPostLoginPath } from '@/routes/redirect'
import { authClient } from '@/services/authClient'
import { getAuthErrorMessage, getGoogleCallbackErrorMessage } from './authErrors'
import { GoogleIcon } from './GoogleIcon'

// Si Google o Better Auth rechazan el ingreso, el usuario vuelve a esta misma página con ?error=<código>.
const CALLBACK_ERROR_PARAM = 'error'

// El frontend y el backend están en dominios distintos: Better Auth necesita la dirección completa.
const toAbsoluteUrl = (path: string) => new URL(path, window.location.origin).href

/** "Continuar con Google" (RF-15), con el separador que lo divide del formulario de email. */
export function GoogleSignIn() {
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const [isRedirecting, setIsRedirecting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)

  const callbackError = searchParams.get(CALLBACK_ERROR_PARAM)
  const errorMessage = startError ?? (callbackError ? getGoogleCallbackErrorMessage(callbackError) : null)

  const handleClick = async () => {
    setStartError(null)
    setIsRedirecting(true)
    // Al volver de Google con la sesión, se llega directo a la ruta que se había pedido antes del login.
    const { error } = await authClient.signIn.social({
      provider: 'google',
      callbackURL: toAbsoluteUrl(getPostLoginPath(location.state)),
      errorCallbackURL: toAbsoluteUrl(location.pathname),
    })
    // Si sale bien, el navegador ya se está yendo a Google y el botón queda deshabilitado.
    if (error) {
      setIsRedirecting(false)
      setStartError(getAuthErrorMessage(error))
    }
  }

  return (
    <FieldGroup>
      {errorMessage && <FormErrorAlert message={errorMessage} />}
      <Button type="button" variant="outline" className="w-full" disabled={isRedirecting} onClick={handleClick}>
        <GoogleIcon />
        Continuar con Google
      </Button>
      <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">o con tu email</FieldSeparator>
    </FieldGroup>
  )
}
