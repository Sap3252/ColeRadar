import { DEFAULT_LIMIT, type AdminUser } from '@coleradar/shared'
import { useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { AdminUserItem } from '@/components/users/AdminUserItem'
import { ConfirmRoleChangeModal } from '@/components/users/ConfirmRoleChangeModal'
import { getOtherRole, ROLE_LABELS } from '@/components/users/userRoles'
import { useAuthSession } from '@/hooks/useAuthSession'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useListUsersQuery, useUpdateUserRoleMutation } from '@/services/usersApi'

export function AdminUsersPage() {
  const [page, setPage] = usePageParam()
  const { session } = useAuthSession()
  const { data, isLoading, isFetching, isError, refetch } = useListUsersQuery({ page, limit: DEFAULT_LIMIT })
  const [updateUserRole, { isLoading: isSaving }] = useUpdateUserRoleMutation()
  const [userToChange, setUserToChange] = useState<AdminUser | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  const handleConfirmRoleChange = async () => {
    if (!userToChange) return
    const role = getOtherRole(userToChange.role)
    try {
      await updateUserRole({ id: userToChange.id, role }).unwrap()
      toast.success(`${userToChange.name} ahora es ${ROLE_LABELS[role].toLowerCase()}`)
      setUserToChange(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando usuarios…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los usuarios." onRetry={refetch} />
    if (data.total === 0) {
      return <EmptyState title="Todavía no hay usuarios" description="Aparecen acá cuando alguien se registra." />
    }
    // Página vacía con usuarios en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando usuarios…" />
    return (
      <>
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((user) => (
            <AdminUserItem
              key={user.id}
              user={user}
              isCurrentUser={user.id === session?.user.id}
              onChangeRole={setUserToChange}
            />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      <PageHeader title="Usuarios" description="Los más nuevos primero. Los admin pueden entrar a este panel." />
      {renderContent()}
      <ConfirmRoleChangeModal
        user={userToChange}
        isSaving={isSaving}
        onCancel={() => setUserToChange(null)}
        onConfirm={handleConfirmRoleChange}
      />
    </>
  )
}
