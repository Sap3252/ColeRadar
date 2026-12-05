import { Link, useLocation } from 'react-router'
import { AuthCard } from '@/components/auth/AuthCard'
import { GoogleSignIn } from '@/components/auth/GoogleSignIn'
import { LoginForm } from '@/components/auth/LoginForm'
import { FieldGroup } from '@/components/ui/field'
import { PATHS } from '@/routes/paths'

export function LoginPage() {
  const location = useLocation()

  return (
    <AuthCard
      title="Ingresar"
      description="Entrá con Google o con tu email y contraseña."
      footer={
        <p>
          ¿No tenés cuenta?{' '}
          {/* Se pasa la ruta de vuelta: al registrarse se regresa adonde se estaba antes del ingreso. */}
          <Link
            to={PATHS.register}
            state={location.state}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Registrate
          </Link>
        </p>
      }
    >
      <FieldGroup>
        <GoogleSignIn />
        <LoginForm />
      </FieldGroup>
    </AuthCard>
  )
}
