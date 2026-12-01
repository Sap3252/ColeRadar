import { ADMIN_ROLE, type AdminUser } from '@coleradar/shared'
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

interface ConfirmRoleChangeModalProps {
  /** El usuario al que se le cambia el rol; sin él, el modal está cerrado. */
  user: AdminUser | null
  isSaving?: boolean
  onCancel: () => void
  onConfirm: () => void
}

interface RoleChangeTexts {
  title: string
  description: string
  confirm: string
}

function getTexts({ name, role }: AdminUser): RoleChangeTexts {
  if (role === ADMIN_ROLE) {
    return {
      title: `¿Quitarle el rol de admin a ${name}?`,
      description: 'Va a dejar de poder entrar al panel de administración.',
      confirm: 'Quitar admin',
    }
  }
  return {
    title: `¿Hacer admin a ${name}?`,
    description: 'Va a poder entrar al panel y crear, editar y eliminar avisos y lugares, y cambiar roles.',
    confirm: 'Hacer admin',
  }
}

export function ConfirmRoleChangeModal({ user, isSaving = false, onCancel, onConfirm }: ConfirmRoleChangeModalProps) {
  // Mientras se guarda no se deja cerrar (Escape o clic afuera) para no perder el resultado.
  const handleOpenChange = (open: boolean) => {
    if (!open && !isSaving) onCancel()
  }

  const texts = user ? getTexts(user) : null

  return (
    <AlertDialog open={user !== null} onOpenChange={handleOpenChange}>
      <AlertDialogContent>
        {texts && (
          <>
            <AlertDialogHeader>
              <AlertDialogTitle>{texts.title}</AlertDialogTitle>
              <AlertDialogDescription>{texts.description}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isSaving}>Cancelar</AlertDialogCancel>
              {/* Button común y no AlertDialogAction: Action cierra el modal antes de que termine el cambio. */}
              <Button disabled={isSaving} onClick={onConfirm}>
                {texts.confirm}
              </Button>
            </AlertDialogFooter>
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  )
}
