import { DEFAULT_LIMIT, type Notice } from '@coleradar/shared'
import { Archive, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { Pagination } from '@/components/layout/Pagination'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { ConfirmDeleteModal, type DeleteMode } from '@/components/modals/ConfirmDeleteModal'
import { AdminNoticeItem } from '@/components/notices/AdminNoticeItem'
import { NoticeSuggestionsPanel } from '@/components/notices/NoticeSuggestionsPanel'
import { PossibleDetoursPanel } from '@/components/notices/PossibleDetoursPanel'
import { Button } from '@/components/ui/button'
import { useKeepPageInRange } from '@/hooks/useKeepPageInRange'
import { usePageParam } from '@/hooks/usePageParam'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useDeleteNoticeMutation, useListNoticesQuery } from '@/services/noticesApi'

const DELETED_MESSAGES: Record<DeleteMode, string> = {
  soft: 'Aviso dado de baja',
  hard: 'Aviso eliminado definitivamente',
}

function NewNoticeButton() {
  return (
    <Button asChild>
      <Link to={PATHS.adminNewNotice}>
        <Plus aria-hidden />
        Nuevo aviso
      </Link>
    </Button>
  )
}

function DeactivatedNoticesButton() {
  return (
    <Button asChild variant="outline">
      <Link to={PATHS.adminDeactivatedNotices}>
        <Archive aria-hidden />
        Dados de baja
      </Link>
    </Button>
  )
}

export function AdminNoticesPage() {
  const [page, setPage] = usePageParam()
  const { data, isLoading, isFetching, isError, refetch } = useListNoticesQuery({ page, limit: DEFAULT_LIMIT })
  const [deleteNotice, { isLoading: isDeleting }] = useDeleteNoticeMutation()
  const [noticeToDelete, setNoticeToDelete] = useState<Notice | null>(null)

  useKeepPageInRange(page, data?.totalPages ?? 0, setPage)

  const handleConfirmDelete = async (mode: DeleteMode) => {
    if (!noticeToDelete) return
    try {
      await deleteNotice({ id: noticeToDelete.id, hard: mode === 'hard' }).unwrap()
      toast.success(DELETED_MESSAGES[mode])
      setNoticeToDelete(null)
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando avisos…" />
    if (isError || !data) return <LoadError message="No pudimos cargar los avisos." onRetry={refetch} />
    if (data.total === 0) {
      return (
        <EmptyState
          title="Todavía no hay avisos"
          description="Publicá el primero para que aparezca en el inicio y en la ficha de cada línea."
          action={<NewNoticeButton />}
        />
      )
    }
    // Página vacía con avisos en otras: useKeepPageInRange ya está pasando a la última página.
    if (data.data.length === 0) return <LoadingIndicator message="Cargando avisos…" />
    return (
      <>
        {/* Mientras llega la página nueva se atenúa la actual, para que se note el cambio. */}
        <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
          {data.data.map((notice) => (
            <AdminNoticeItem key={notice.id} notice={notice} onDelete={setNoticeToDelete} />
          ))}
        </ul>
        <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <>
      <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      <PageHeader
        title="Avisos"
        description="Desvíos, cortes, refuerzos y paros. Los más urgentes aparecen primero."
        actions={
          <>
            <DeactivatedNoticesButton />
            <NewNoticeButton />
          </>
        }
      />
      <NoticeSuggestionsPanel />
      <PossibleDetoursPanel />
      <h2 className={cn(SECTION_TITLE, 'mb-3')}>Avisos publicados</h2>
      {renderContent()}
      <ConfirmDeleteModal
        isOpen={noticeToDelete !== null}
        itemName={noticeToDelete?.title ?? ''}
        isDeleting={isDeleting}
        onCancel={() => setNoticeToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
