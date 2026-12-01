import { skipToken } from '@reduxjs/toolkit/query'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { BackLink } from '@/components/layout/BackLink'
import { PageHeader } from '@/components/layout/PageHeader'
import { NoticeForm } from '@/components/notices/NoticeForm'
import {
  toNoticeFormValuesFromSuggestion,
  type NoticeFormOutput,
} from '@/components/notices/noticeFormSchema'
import { NOTICE_SUGGESTION_PARAM, PATHS } from '@/routes/paths'
import { getApiErrorMessage } from '@/services/apiErrors'
import { useCreateNoticeMutation } from '@/services/noticesApi'
import {
  useGetNoticeSuggestionQuery,
  useUpdateNoticeSuggestionMutation,
} from '@/services/noticeSuggestionsApi'

export function NewNoticePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // Si se llegó desde "Crear aviso" en un desvío del Ente, el formulario arranca con su borrador.
  const suggestionId = searchParams.get(NOTICE_SUGGESTION_PARAM)
  const { data: suggestion, isLoading, error, refetch } = useGetNoticeSuggestionQuery(suggestionId ?? skipToken)
  const [createNotice] = useCreateNoticeMutation()
  const [updateSuggestion] = useUpdateNoticeSuggestionMutation()

  const handleSubmit = async (values: NoticeFormOutput) => {
    await createNotice(values).unwrap()
    // El aviso ya se publicó: si falla marcar la sugerencia como usada, solo queda pendiente en la lista.
    if (suggestionId) await updateSuggestion({ id: suggestionId, changes: { status: 'used' } }).catch(() => undefined)
    toast.success('Aviso publicado')
    navigate(PATHS.adminNotices)
  }

  const renderForm = () => {
    if (!suggestionId) return <NoticeForm submitLabel="Publicar aviso" onSubmit={handleSubmit} />
    if (isLoading) return <LoadingIndicator message="Armando el borrador…" />
    if (!suggestion) return <LoadError message={getApiErrorMessage(error)} onRetry={refetch} />
    return (
      <NoticeForm
        key={suggestion.id}
        defaultValues={toNoticeFormValuesFromSuggestion(suggestion)}
        submitLabel="Publicar aviso"
        onSubmit={handleSubmit}
      />
    )
  }

  return (
    <div className="mx-auto max-w-xl">
      <BackLink to={PATHS.adminNotices}>Avisos</BackLink>
      <PageHeader
        title="Nuevo aviso"
        description={
          suggestion && (
            <>
              Borrador armado por IA con{' '}
              <a href={suggestion.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                la publicación del Ente
              </a>
              . Revisá las líneas, las fechas y el texto antes de publicarlo.
            </>
          )
        }
      />
      {renderForm()}
    </div>
  )
}
