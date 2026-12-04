import type { AdminSession } from '@coleradar/shared'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { describeDevice } from './sessionFormat'

interface ConfirmRevokeSessionModalProps {
  /** La sesión que se va a cerrar; sin ella, el modal está cerrado. */
  session: AdminSession | null
  isRevoking?: boolean
  onCancel: () => void
  onConfirm: () => void
}

export function ConfirmRevokeSessionModal({
  session,
  isRevoking = false,
  onCancel,
  onConfirm,
}: ConfirmRevokeSessionModalProps) {
  // Mientras se cierra no se deja cerrar el modal (Escape o clic afuera) para no perder el resultado.
  const handleOpenChange = (open: boolean) => {
    if (!open && !isRevoking) onCancel()
  }

  return (
    <AlertDialog open={session !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        {session && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>
                ¿Cerrar la sesión de {session.user.name} en {describeDevice(session.userAgent).label}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Para volver a usar su cuenta en ese dispositivo va a tener que ingresar de nuevo. Sus otras
                sesiones siguen abiertas.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isRevoking}>Cancelar</AlertDialogCancel>
              {/* Button común y no AlertDialogAction: Action cierra el modal antes de que termine el cierre. */}
              <Button variant="destructive" disabled={isRevoking} onClick={onConfirm}>
                Cerrar sesión
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
