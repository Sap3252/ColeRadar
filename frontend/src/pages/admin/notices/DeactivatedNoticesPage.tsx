import { DEFAULT_LIMIT, type Notice } from '@coleradar/shared'
import { useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { ConfirmDeleteModal } from '@/components/modals/ConfirmDeleteModal'
import { DeactivatedNoticeItem } from '@/components/notices/DeactivatedNoticeItem'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import {
  useDeleteNoticeMutation,
  useListDeactivatedNoticesQuery,
  useRestoreNoticeMutation,
} from '@/services/noticesApi'

export function DeactivatedNoticesPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading, isFetching, isError, refetch } = useListDeactivatedNoticesQuery({
    page,
    limit: DEFAULT_LIMIT,
  })
  const [restoreNotice, { isLoading: isRestoring, originalArgs: restoringId }] = useRestoreNoticeMutation()
  const [deleteNotice, { isLoading: isDeleting }] = useDeleteNoticeMutation()
  const [noticeToDelete, setNoticeToDelete] = useState<Notice | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  const handleRestore = async (notice: Notice) => {
    try {
      await restoreNotice(notice.id).unwrap()
      toast.success(`«${notice.title}» se ve de nuevo en la vista pública`)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const handleConfirmDelete = async () => {
    if (!noticeToDelete) return
    try {
      await deleteNotice({ id: noticeToDelete.id, hard: true }).unwrap()
      toast.success('Aviso eliminado definitivamente')
      setNoticeToDelete(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando avisos dados de baja…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los avisos dados de baja." onRetry={refetch} />
    if (data.total === 0) {
      return (
        <EmptyState
          title="No hay avisos dados de baja"
          description="Cuando des de baja un aviso, va a aparecer acá para recuperarlo o eliminarlo."
        />
      )
    }
    // Página vacía con avisos en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando avisos dados de baja…" />
    return (
      <>
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((notice) => (
            <DeactivatedNoticeItem
              key={notice.id}
              notice={notice}
              isRestoring={isRestoring && restoringId === notice.id}
              onRestore={handleRestore}
              onDelete={setNoticeToDelete}
            />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      <BackLink to={PATHS.adminNotices}>Avisos</BackLink>
      <PageHeader
        title="Avisos dados de baja"
        description="No se ven en la vista pública ni los usa el asistente. Los dados de baja más recientes, primero."
      />
      {renderContent()}
      <ConfirmDeleteModal
        isOpen={noticeToDelete !== null}
        itemName={noticeToDelete?.title ?? ''}
        isDeleting={isDeleting}
        canDeactivate={false}
        onCancel={() => setNoticeToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
