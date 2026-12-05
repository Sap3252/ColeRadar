import type { NoticeSuggestion, SyncNoticeSuggestionsResult } from '@coleradar/shared'
import { RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/feedback/EmptyState'
import { LoadError } from '@/components/feedback/LoadError'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/services/apiErrors'
import {
  useListNoticeSuggestionsQuery,
  useSyncNoticeSuggestionsMutation,
  useUpdateNoticeSuggestionMutation,
} from '@/services/noticeSuggestionsApi'
import { NoticeSuggestionItem } from './NoticeSuggestionItem'

function describeAdded(added: number): string {
  if (added === 0) return 'No hay novedades del Ente'
  return added === 1 ? 'Hay 1 desvío nuevo para revisar' : `Hay ${added} desvíos nuevos para revisar`
}

function describeSyncResult({ added, failed }: SyncNoticeSuggestionsResult): string {
  if (failed === 0) return describeAdded(added)
  return `${describeAdded(added)}. ${failed} no se pudieron leer: se reintentan en la próxima búsqueda.`
}

/**
 * Desvíos, cortes y refuerzos que publicó el Ente de la Movilidad, con el borrador de aviso que armó el
 * LLM. Se buscan a pedido del admin, que revisa cada borrador antes de publicarlo.
 */
export function NoticeSuggestionsPanel() {
  const { data: suggestions, isLoading, isFetching, isError, refetch } = useListNoticeSuggestionsQuery()
  const [syncSuggestions, { isLoading: isSyncing }] = useSyncNoticeSuggestionsMutation()
  const [updateSuggestion, { isLoading: isDismissing }] = useUpdateNoticeSuggestionMutation()

  const handleSync = async () => {
    try {
      const result = await syncSuggestions().unwrap()
      toast.success(describeSyncResult(result))
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const handleDismiss = async (suggestion: NoticeSuggestion) => {
    try {
      await updateSuggestion({ id: suggestion.id, changes: { status: 'dismissed' } }).unwrap()
      toast.success('Sugerencia descartada')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  const renderContent = () => {
    if (isLoading) return <LoadingIndicator message="Cargando novedades del Ente…" />
    if (isError || !suggestions) {
      return <LoadError message="No pudimos cargar las novedades del Ente." onRetry={refetch} />
    }
    if (suggestions.length === 0) {
      return (
        <EmptyState
          title="No hay novedades del Ente para revisar"
          description="Buscá novedades para traer los desvíos vigentes del Ente que todavía no viste."
        />
      )
    }
    return (
      <ul className={cn(SURFACE_LIST, 'transition-opacity', isFetching && 'opacity-60')}>
        {suggestions.map((suggestion) => (
          <NoticeSuggestionItem
            key={suggestion.id}
            suggestion={suggestion}
            isDismissing={isDismissing}
            onDismiss={handleDismiss}
          />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="notice-suggestions-title" className="mb-8 space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 id="notice-suggestions-title" className={SECTION_TITLE}>
            Novedades del Ente de la Movilidad
          </h2>
          <p className="text-sm text-muted-foreground">
            Desvíos del documento y del blog del Ente, con un borrador armado por IA. Revisalo antes de publicarlo.
          </p>
        </div>
        <Button variant="outline" onClick={handleSync} disabled={isSyncing}>
          <RefreshCw className={cn(isSyncing && 'animate-spin motion-reduce:animate-none')} aria-hidden />
          {isSyncing ? 'Buscando…' : 'Buscar novedades'}
        </Button>
      </div>
      {renderContent()}
    </section>
  )
}
