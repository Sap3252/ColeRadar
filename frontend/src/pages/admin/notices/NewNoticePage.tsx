import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { NoticeForm } from '@/components/notices/NoticeForm'
import type { NoticeFormOutput } from '@/components/notices/noticeFormSchema'
import { PATHS } from '@/routes/paths'
import { useCreateNoticeMutation } from '@/services/noticesApi'

export function NewNoticePage() {
  const navigate = useNavigate()
  const [createNotice] = useCreateNoticeMutation()

  const handleSubmit = async (values: NoticeFormOutput) => {
    await createNotice(values).unwrap()
    toast.success('Aviso publicado')
    navigate(PATHS.adminNotices)
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to={PATHS.adminNotices}>Avisos</BackLink>
      <PageHeader title="Nuevo aviso" />
      <NoticeForm submitLabel="Publicar aviso" onSubmit={handleSubmit} />
    </div>
  )
}
