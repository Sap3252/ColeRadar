import type { AdminPossibleDetour } from '@coleradar/shared'
import { ExternalLink, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { formatTime } from '@/components/planner/tripFormat'
import { LineBadge } from '@/components/transit/LineBadge'
import { Button } from '@/components/ui/button'
import { useLineByName } from '@/hooks/useLineByName'
import { getStopPath, PATHS } from '@/routes/paths'
import { useListAllPossibleDetoursQuery } from '@/services/transitApi'

function PossibleDetourItem({ detour, color }: { detour: AdminPossibleDetour; color?: string }) {
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <LineBadge name={detour.line} color={color} />
        <div className="min-w-0 space-y-1 text-sm">
          <p className="font-medium">
            {detour.stop.name} <span className="font-normal text-muted-foreground">· parada {detour.stop.id}</span>
          </p>
          <p className="text-muted-foreground">Marcada hasta las {formatTime(detour.until)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={getStopPath(detour.stop.id)}>
            <ExternalLink aria-hidden />
            Ver parada
          </Link>
        </Button>
        <Button asChild size="sm">
          <Link to={PATHS.adminNewNotice}>
            <Plus aria-hidden />
            Crear aviso
          </Link>
        </Button>
      </div>
    </li>
  )
}

/**
 * RF-20: líneas que los usuarios marcaron como posible desvío con "¿Pasó el colectivo?". La marca se va
 * sola; si el admin confirma el desvío, publica un aviso.
 */
export function PossibleDetoursPanel() {
  const { data: detours, isLoading, isError, refetch } = useListAllPossibleDetoursQuery()
  const lineByName = useLineByName()

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando los posibles desvíos…" />
    if (isError || !detours) return <LoadError message="No pudimos cargar los posibles desvíos." onRetry={refetch} />
    if (detours.length === 0) {
      return <p className="text-sm text-muted-foreground">Ningún usuario avisó de un posible desvío en la última hora.</p>
    }
    return (
      <ul className={SURFACE_LIST}>
        {detours.map((detour) => (
          <PossibleDetourItem
            key={`${detour.stop.id}-${detour.line}`}
            detour={detour}
            color={lineByName.get(detour.line)?.color}
          />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="possible-detours-title" className="mb-8 space-y-3">
      <div className="space-y-1">
        <h2 id="possible-detours-title" className={SECTION_TITLE}>
          Posibles desvíos avisados por usuarios
        </h2>
        <p className="text-sm text-muted-foreground">
          Líneas que varios usuarios marcaron como que no pasaron por una parada. Si confirmás el desvío, publicá un
          aviso.
        </p>
      </div>
      {renderContent()}
    </section>
  )
}
