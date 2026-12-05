import { Link, useLocation } from 'react-router'
import { chatClosed } from '@/app/chatSlice'
import { useAppDispatch } from '@/app/hooks'
import { Button } from '@/components/ui/button'
import { PATHS } from '@/routes/paths'
import { AssistantAvatar } from './AssistantAvatar'
import { ASSISTANT_TOPICS } from './assistantTopics'
import { withAssistantOpen } from './assistantUrl'

/** El asistente es solo para usuarios logueados: al ingresar se vuelve a la pantalla en la que estaba, con el chat abierto. */
export function AssistantLoginPrompt() {
  const location = useLocation()
  const dispatch = useAppDispatch()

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
        {/* Se cierra el chat, que abierto tapa la pantalla de ingreso (en el celular, casi entera), y se
            vuelve a abrir al regresar. */}
        <Link to={PATHS.login} state={{ from: withAssistantOpen(location) }} onClick={() => dispatch(chatClosed())}>
          Ingresar
        </Link>
      </Button>
    </div>
  )
}
