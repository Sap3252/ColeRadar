import { DEFAULT_LIMIT, type AdminSession } from '@coleradar/shared'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { AdminSessionItem } from '@/components/sessions/AdminSessionItem'
import { ConfirmRevokeSessionModal } from '@/components/sessions/ConfirmRevokeSessionModal'
import { Button } from '@/components/ui/button'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS, SESSIONS_USER_PARAM } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useListSessionsQuery, useRevokeSessionMutation } from '@/services/sessionsApi'

const ALL_SESSIONS_DESCRIPTION =
  'Las más nuevas primero. Cerrá las que no se reconozcan, por ejemplo la de un celular perdido.'

export function AdminSessionsPage() {
  const [page, setPage] = usePageParam()
  const [searchParams] = useSearchParams()
  // Desde "Ver sesiones" en la lista de usuarios: solo las de ese usuario.
  const userId = searchParams.get(SESSIONS_USER_PARAM) ?? undefined
  const { data, isLoading, isFetching, isError, refetch } = useListSessionsQuery({
    page,
    limit: DEFAULT_LIMIT,
    userId,
  })
  const [revokeSession, { isLoading: isRevoking }] = useRevokeSessionMutation()
  const [sessionToRevoke, setSessionToRevoke] = useState<AdminSession | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  // El nombre sale de sus sesiones: si no tiene ninguna abierta, no se sabe y se nombra en general.
  const userName = data?.data[0]?.user.name ?? 'este usuario'

  const handleConfirmRevoke = async () => {
    if (!sessionToRevoke) return
    try {
      await revokeSession(sessionToRevoke.id).unwrap()
      toast.success(`Se cerró la sesión de ${sessionToRevoke.user.name}`)
      setSessionToRevoke(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando sesiones…" />
    if (isError || !data) return <LoadError message="No pudimos cargar las sesiones." onRetry={refetch} />
    if (data.total === 0) {
      return (
        <EmptyState
          title={userId ? `${userName} no tiene sesiones abiertas` : 'No hay sesiones abiertas'}
          description="Aparecen acá cuando alguien ingresa desde un navegador."
        />
      )
    }
    // Página vacía con sesiones en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando sesiones…" />
    return (
      <>
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((session) => (
            <AdminSessionItem key={session.id} session={session} onRevoke={setSessionToRevoke} />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      {userId ? (
        <BackLink to={PATHS.adminUsers}>Usuarios</BackLink>
      ) : (
        <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      )}
      <PageHeader
        title={userId ? `Sesiones de ${userName}` : 'Sesiones abiertas'}
        description={userId ? 'Cada navegador o dispositivo desde el que ingresó.' : ALL_SESSIONS_DESCRIPTION}
      />
      {userId && (
        <Button variant="outline" size="sm" className="mb-4" asChild>
          <Link to={PATHS.adminSessions}>Ver las de todos</Link>
        </Button>
      )}
      {renderContent()}
      <ConfirmRevokeSessionModal
        session={sessionToRevoke}
        isRevoking={isRevoking}
        onCancel={() => setSessionToRevoke(null)}
        onConfirm={handleConfirmRevoke}
      />
    </>
  )
}
