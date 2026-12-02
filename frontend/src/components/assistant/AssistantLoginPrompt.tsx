import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { PATHS } from '@/routes/paths'

/** El asistente es solo para usuarios logueados: al ingresar se vuelve a la pantalla en la que estaba. */
export function AssistantLoginPrompt() {
  const location = useLocation()

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <p className="text-sm text-muted-foreground">
        Ingresá para preguntarle al asistente cuál es tu parada, cuándo pasa tu colectivo o cómo llegar a un lugar.
      </p>
      <Button asChild>
        <Link to={PATHS.login} state={{ from: location }}>
          Ingresar
        </Link>
      </Button>
    </div>
  )
}
