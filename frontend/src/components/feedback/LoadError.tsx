import { CircleAlert, RotateCw } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'

interface LoadErrorProps {
  message: string
  onRetry: () => void
}

/** Error al traer datos del servidor, con la opción de volver a intentar. */
export function LoadError({ message, onRetry }: LoadErrorProps) {
  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden />
      <AlertTitle>{message}</AlertTitle>
      <AlertDescription>
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          <RotateCw aria-hidden />
          Reintentar
        </Button>
      </AlertDescription>
    </Alert>
  )
}
