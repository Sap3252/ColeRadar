import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useReportStopPassageMutation } from '@/services/transitApi'

/** El backend responde 409 si el usuario ya votó por esa línea en esa parada hace poco. */
const ALREADY_VOTED_STATUS = 409

interface PassageQuestionProps {
  stopId: string
  line: string
}

/**
 * RF-20, "¿Pasó el colectivo?": cuando una línea llega a 0 minutos, el usuario logueado avisa si pasó.
 * Con varios "no pasó", la línea queda marcada como posible desvío en esta parada.
 */
export function PassageQuestion({ stopId, line }: PassageQuestionProps) {
  const [reportStopPassage, { isLoading }] = useReportStopPassageMutation()
  const [isAnswered, setIsAnswered] = useState(false)

  const vote = async (passed: boolean) => {
    try {
      await reportStopPassage({ stopId, line, passed }).unwrap()
      setIsAnswered(true)
    } catch (error) {
      // Si ya había votado, para el usuario la pregunta también está respondida.
      if (getApiErrorStatus(error) === ALREADY_VOTED_STATUS) setIsAnswered(true)
      toast.error(getApiErrorMessage(error))
    }
  }

  if (isAnswered) {
    return (
      <p className="px-4 pb-4 text-sm text-muted-foreground" role="status">
        ¡Gracias por avisar!
      </p>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pb-4 text-sm">
      <span className="font-medium">¿Pasó el {line}?</span>
      <Button variant="outline" size="sm" onClick={() => vote(true)} disabled={isLoading}>
        Sí
      </Button>
      <Button variant="outline" size="sm" onClick={() => vote(false)} disabled={isLoading}>
        No
      </Button>
    </div>
  )
}
