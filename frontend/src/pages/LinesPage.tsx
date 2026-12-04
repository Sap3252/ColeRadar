import { ChevronRight, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { PageHeader } from '@/components/layout/PageHeader'
import { SURFACE } from '@/components/layout/surfaces'
import { LineBadge } from '@/components/transit/LineBadge'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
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
      return <EmptyState title={`No hay ninguna línea que coincida con "${search.trim()}"`} />
    }
    return (
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {visibleLines.map((line) => (
          <li key={line.id}>
            <Link
              to={getLinePath(line.id)}
              className={cn(
                SURFACE,
                'flex items-center gap-3 p-3 transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none',
              )}
            >
              <LineBadge name={line.name} color={line.color} />
              <span className="flex-1 text-sm text-muted-foreground">{line.company}</span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <>
      <PageHeader title="Líneas" description="Elegí una línea para ver su recorrido, sus paradas y sus avisos." />
      <div className="space-y-4">
        <div className="relative max-w-sm">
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
