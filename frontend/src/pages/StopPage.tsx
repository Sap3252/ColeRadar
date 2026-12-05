import { skipToken } from '@reduxjs/toolkit/query'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { LineBadge } from '@/components/transit/LineBadge'
import { StopArrivals } from '@/components/transit/StopArrivals'
import { StopSearchForm } from '@/components/transit/StopSearchForm'
import { describeStop } from '@/components/transit/stopFormat'
import { useLineByName } from '@/hooks/useLineByName'
import { getLinePath, PATHS } from '@/routes/paths'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { useGetStopQuery } from '@/services/transitApi'

export function StopPage() {
  const { id } = useParams<'id'>()
  const { data: stop, error, isLoading, refetch } = useGetStopQuery(id ?? skipToken)
  const lineByName = useLineByName()

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Buscando la parada…" />
    if (getApiErrorStatus(error) === 404) {
      return (
        <EmptyState
          title={`No existe la parada ${id}`}
          description="Revisá el número en el cartel de la parada y probá de nuevo."
          action={<StopSearchForm />}
        />
      )
    }
    if (!id || !stop) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />

    return (
      <div className="space-y-6">
        <PageHeader title={stop.name} description={describeStop(stop)} />
        <section aria-label="Líneas que pasan por la parada" className="flex flex-wrap gap-2">
          {stop.lines.map((lineName) => {
            const line = lineByName.get(lineName)
            return (
              <Link
                key={lineName}
                to={line ? getLinePath(line.id) : PATHS.lines}
                className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
              >
                <LineBadge name={lineName} color={line?.color} />
              </Link>
            )
          })}
        </section>
        {/* key: al cambiar de parada se reinicia la consulta de arribos. */}
        <StopArrivals key={stop.id} stopId={stop.id} />
      </div>
    )
  }

  return (
    <>
      <BackLink to={PATHS.stops}>Paradas</BackLink>
      {renderContent()}
    </>
  )
}
