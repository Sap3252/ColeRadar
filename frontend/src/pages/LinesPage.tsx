import { ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { PageHeader } from '@/components/layout/PageHeader'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { LineBadge } from '@/components/transit/LineBadge'
import { formatCompany } from '@/components/transit/lineFormat'
import { Input } from '@/components/ui/input'
import { getLinePath } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useListLinesQuery } from '@/services/transitApi'

/** RF-01: listado de las líneas con búsqueda por número o nombre ("143", "rojo", "enlace"). */
export function LinesPage() {
  const { data: lines, error, isLoading, refetch } = useListLinesQuery()
  const [search, setSearch] = useState('')

  // Son unas 50 líneas: se filtran en el navegador, sin pedirle nada al servidor.
  const query = search.trim().toLowerCase()
  const visibleLines = lines?.filter(({ name }) => name.toLowerCase().includes(query)) ?? []

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando líneas…" />
    if (error || !lines) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />
    if (visibleLines.length === 0) {
      return (
        <EmptyState
          title={`No hay ninguna línea que coincida con "${search.trim()}"`}
          description="Buscala por el número, por ejemplo 143, o por el color, por ejemplo rojo."
        />
      )
    }
    return (
      <ul className={SURFACE_LIST}>
        {visibleLines.map((line) => (
          <li key={line.id}>
            <Link
              to={getLinePath(line.id)}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-inset"
            >
              <LineBadge name={line.name} color={line.color} />
              {/* A la derecha: los carteles tienen anchos distintos y la empresa quedaría desalineada. */}
              <span className="flex-1 text-right text-sm text-muted-foreground">{formatCompany(line.company)}</span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <PageHeader title="Líneas" description="Elegí una línea para ver su recorrido, sus paradas y sus avisos." />
      {/* Las filas son cortas (cartel y empresa): a lo ancho de la pantalla quedarían vacías. */}
      <div className="max-w-2xl space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscá por número, por ejemplo 143"
            aria-label="Buscar línea"
            className="pl-8"
          />
        </div>
        {renderContent()}
      </div>
    </>
  )
}
