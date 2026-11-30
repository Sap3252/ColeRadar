import { MAX_LIMIT, type Notice } from '@coleradar/shared'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { ConfirmDeleteModal, type DeleteMode } from '@/components/modals/ConfirmDeleteModal'
import { AdminNoticeItem } from '@/components/notices/AdminNoticeItem'
import { Button } from '@/components/ui/button'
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

export function AdminNoticesPage() {
  // Hasta sumar la paginación se piden todos los que entran en una página de la API.
  const { data, isLoading, isError, refetch } = useListNoticesQuery({ limit: MAX_LIMIT })
  const [deleteNotice, { isLoading: isDeleting }] = useDeleteNoticeMutation()
  const [noticeToDelete, setNoticeToDelete] = useState<Notice | null>(null)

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
    if (data.data.length === 0) {
      return (
        <EmptyState
          title="Todavía no hay avisos"
          description="Publicá el primero para que aparezca en el inicio y en la ficha de cada línea."
          action={<NewNoticeButton />}
        />
      )
    }
    return (
      <ul className="divide-y rounded-xl border">
        {data.data.map((notice) => (
          <AdminNoticeItem key={notice.id} notice={notice} onDelete={setNoticeToDelete} />
        ))}
      </ul>
    )
  }

  return (
    <>
      <BackLink to={PATHS.admin}>Panel de administración</BackLink>
      <PageHeader
        title="Avisos"
        description="Desvíos, cortes, refuerzos y paros. Los más urgentes aparecen primero."
        actions={<NewNoticeButton />}
      />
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
