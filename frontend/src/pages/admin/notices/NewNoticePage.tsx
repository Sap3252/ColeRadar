import { MIN_GEOCODE_LENGTH } from '@coleradar/shared'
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
import { useGeocodeQuery } from '@/services/plannerApi'

export function NewNoticePage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // Si se llegó desde "Crear aviso" en un desvío del Ente, el formulario arranca con su borrador.
  const suggestionId = searchParams.get(NOTICE_SUGGESTION_PARAM)
  const { data: suggestion, isLoading, error, refetch } = useGetNoticeSuggestionQuery(suggestionId ?? skipToken)
  // El lugar del desvío se busca acá, en el navegador: la API municipal no les responde a los servidores
  // en la nube. Si no se encuentra o falla, el formulario arranca sin ubicación y el admin la busca.
  const place = suggestion?.place
  const placeResults = useGeocodeQuery(place && place.length >= MIN_GEOCODE_LENGTH ? place : skipToken)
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
    if (placeResults.isLoading) return <LoadingIndicator message="Ubicando el lugar del desvío…" />
    return (
      <NoticeForm
        key={suggestion.id}
        defaultValues={toNoticeFormValuesFromSuggestion(suggestion, placeResults.data?.[0])}
        placeHint={place ?? undefined}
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
              . Revisá las líneas, las fechas, el texto y el lugar antes de publicarlo.
            </>
          )
        }
      />
      {renderForm()}
    </div>
  )
}
