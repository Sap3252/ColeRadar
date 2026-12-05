import { Link, useLocation } from 'react-router'
import { AuthCard } from '@/components/auth/AuthCard'
import { GoogleSignIn } from '@/components/auth/GoogleSignIn'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { FieldGroup } from '@/components/ui/field'
import { PATHS } from '@/routes/paths'

export function RegisterPage() {
  const location = useLocation()

  return (
    <AuthCard
      title="Crear cuenta"
      description="Registrate para usar el asistente y avisar si pasó el colectivo."
      footer={
        <p>
          ¿Ya tenés cuenta?{' '}
          {/* Se pasa la ruta de vuelta: al ingresar se regresa adonde se estaba antes del registro. */}
          <Link
            to={PATHS.login}
            state={location.state}
            className="font-medium text-foreground underline underline-offset-4"
          >
            Ingresá
          </Link>
        </p>
      }
    >
      <FieldGroup>
        <GoogleSignIn />
        <RegisterForm />
      </FieldGroup>
    </AuthCard>
  )
}
