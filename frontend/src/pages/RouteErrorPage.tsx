import { RotateCw } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/button'
import { PATHS } from '@/routes/paths'

/**
 * Reemplaza la pantalla de error de React Router, que muestra el error y el código en crudo. Aparece si una
 * pantalla falla al dibujarse o si no se pudo bajar su archivo (por ejemplo, el del mapa) y la recarga
 * automática de reloadOnNewVersion no alcanzó.
 */
export function RouteErrorPage() {
  return (
    <>
      <PageHeader
        title="No pudimos mostrar esta página"
        description="Puede que se haya cortado la conexión o que haya una versión nueva de ColeRadar. Recargá la página para seguir."
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => window.location.reload()}>
          <RotateCw aria-hidden />
          Recargar
        </Button>
        <Button asChild variant="outline">
          <Link to={PATHS.home}>Volver al inicio</Link>
        </Button>
      </div>
    </>
  )
}
