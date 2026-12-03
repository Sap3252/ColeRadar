import { skipToken } from '@reduxjs/toolkit/query'
import { useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { NoticeForm } from '@/components/notices/NoticeForm'
import { toNoticeFormValues, type NoticeFormOutput } from '@/components/notices/noticeFormSchema'
import { PATHS } from '@/routes/paths'
import { getApiErrorStatus } from '@/services/apiErrors'
import { useGetNoticeQuery, useUpdateNoticeMutation } from '@/services/noticesApi'

export function EditNoticePage() {
  const { id } = useParams<'id'>()
  const navigate = useNavigate()
  const { data: notice, isLoading, error, refetch } = useGetNoticeQuery(id ?? skipToken)
  const [updateNotice] = useUpdateNoticeMutation()

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando el aviso…" />
    if (getApiErrorStatus(error) === 404) {
      return <EmptyState title="Este aviso no existe o ya fue dado de baja" />
    }
    if (!id || !notice) return <LoadError message="No pudimos cargar el aviso." onRetry={refetch} />

    const handleSubmit = async (values: NoticeFormOutput) => {
      // Si se borró la fecha de fin o la ubicación, null le indica a la API que la quite (sin el campo,
      // no la toca).
      const changes = { ...values, endsAt: values.endsAt ?? null, location: values.location ?? null }
      await updateNotice({ id, changes }).unwrap()
      toast.success('Cambios guardados')
      navigate(PATHS.adminNotices)
    }

    return (
      <>
        <PageHeader title="Editar aviso" description={notice.title} />
        {/* key: si cambia el aviso, el formulario arranca de nuevo con sus datos. */}
        <NoticeForm
          key={notice.id}
          defaultValues={toNoticeFormValues(notice)}
          submitLabel="Guardar cambios"
          onSubmit={handleSubmit}
        />
      </>
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to={PATHS.adminNotices}>Avisos</BackLink>
      {renderContent()}
    </div>
  )
}
