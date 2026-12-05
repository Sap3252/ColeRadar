import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useReportStopPassageMutation } from '@/services/transitApi'

/** El backend responde 409 si el usuario ya votó por esa línea en esa parada hace poco. */
const ALREADY_VOTED_STATUS = 409

interface PassageQuestionProps {
  stopId: string
  line: string
  /** El relleno lo decide donde va: debajo del panel o debajo de una fila del radar. */
  className?: string
}

/**
 * RF-20, "¿Pasó el colectivo?": cuando una línea llega a 0 minutos, el usuario logueado avisa si pasó.
 * Con varios "no pasó", la línea queda marcada como posible desvío en esta parada. No repite el nombre
 * de la línea porque va justo debajo de su arribo.
 */
export function PassageQuestion({ stopId, line, className }: PassageQuestionProps) {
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
      <p className={cn('text-sm text-muted-foreground', className)} role="status">
        ¡Gracias por avisar!
      </p>
    )
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2 text-sm', className)}>
      <span className="font-semibold">¿Pasó el colectivo?</span>
      <Button variant="outline" size="sm" onClick={() => vote(true)} disabled={isLoading}>
        Sí
      </Button>
      <Button variant="outline" size="sm" onClick={() => vote(false)} disabled={isLoading}>
        No
      </Button>
    </div>
  )
}
