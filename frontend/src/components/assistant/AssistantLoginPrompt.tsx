import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { PATHS } from '@/routes/paths'
import { AssistantAvatar } from './AssistantAvatar'
import { ASSISTANT_TOPICS } from './assistantTopics'

/** El asistente es solo para usuarios logueados: al ingresar se vuelve a la pantalla en la que estaba. */
export function AssistantLoginPrompt() {
  const location = useLocation()

  return (
    <div className="flex flex-1 flex-col justify-center gap-5 overflow-y-auto p-6">
      <div className="space-y-2">
        <AssistantAvatar size="lg" />
        <p className="font-heading text-3xl leading-none font-bold">Ingresá para preguntarme</p>
        <p className="text-sm text-muted-foreground">Te respondo al toque:</p>
      </div>
      <ul className="space-y-2.5">
        {ASSISTANT_TOPICS.map(({ Icon, label }) => (
          <li key={label} className="flex items-center gap-3 text-sm">
            <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            {label}
          </li>
        ))}
      </ul>
      <Button asChild size="lg">
        <Link to={PATHS.login} state={{ from: location }}>
          Ingresar
        </Link>
      </Button>
    </div>
  )
}
