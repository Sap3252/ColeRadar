import { ADMIN_ROLE } from '@coleradar/shared'
import { LogOut, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAuthSession } from '@/hooks/useAuthSession'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { authClient } from '@/services/authClient'

// El menú va en el encabezado asfalto, que es oscuro también en modo claro: los botones van en claro.
const ON_ASPHALT_OUTLINE =
  'border-asphalt-foreground/35 bg-transparent text-asphalt-foreground hover:bg-asphalt-foreground/10 hover:text-asphalt-foreground dark:border-asphalt-foreground/35 dark:bg-transparent dark:hover:bg-asphalt-foreground/10'
const ON_ASPHALT_GHOST =
  'text-asphalt-foreground hover:bg-asphalt-foreground/10 hover:text-asphalt-foreground dark:hover:bg-asphalt-foreground/10'

export function UserMenu() {
  const { session, isLoading } = useAuthSession()
  const navigate = useNavigate()
  const [isSigningOut, setIsSigningOut] = useState(false)

  // Mientras se verifica la sesión se reserva el lugar del botón: así no parpadea entre "Ingresar" y
  // el usuario, y no parece que falta el login cuando el backend tarda en despertar.
  if (isLoading) {
    return (
      <div
        className="ml-1 h-7 w-20 animate-pulse rounded-md bg-asphalt-foreground/15"
        role="status"
        aria-label="Verificando la sesión"
      />
    )
  }

  if (!session) {
    return (
      <Button asChild variant="outline" size="sm" className={cn(ON_ASPHALT_OUTLINE, 'ml-1')}>
        <Link to={PATHS.login}>Ingresar</Link>
      </Button>
    )
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    // Se va al inicio antes de cerrar la sesión: desde una ruta privada, la ruta protegida
    // reaccionaría primero y mandaría al login en lugar de al inicio.
    navigate(PATHS.home, { replace: true })
    const { error } = await authClient.signOut()
    setIsSigningOut(false)
    if (error) toast.error('No pudimos cerrar la sesión. Probá de nuevo.')
  }

  return (
    <div className="ml-1 flex items-center gap-1">
      {session.user.role === ADMIN_ROLE && (
        <Button asChild variant="ghost" size="sm" className={ON_ASPHALT_GHOST}>
          <Link to={PATHS.admin}>
            <ShieldCheck aria-hidden />
            Admin
          </Link>
        </Button>
      )}
      <span className="hidden max-w-32 truncate px-2 text-sm text-asphalt-foreground/65 sm:inline">
        {session.user.name}
      </span>
      <Button
        variant="outline"
        size="sm"
        className={ON_ASPHALT_OUTLINE}
        onClick={handleSignOut}
        disabled={isSigningOut}
      >
        <LogOut aria-hidden />
        Salir
      </Button>
    </div>
  )
}
