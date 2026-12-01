import type { NoticeSuggestion } from '@coleradar/shared'
import { ExternalLink, FilePlus2, X } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getNewNoticeFromSuggestionPath } from '@/routes/paths'
import { NOTICE_TYPE_LABELS } from './noticeLabels'
import { formatNoticeDate } from './noticeStatus'

interface NoticeSuggestionItemProps {
  suggestion: NoticeSuggestion
  isDismissing: boolean
  onDismiss: (suggestion: NoticeSuggestion) => void
}

export function NoticeSuggestionItem({ suggestion, isDismissing, onDismiss }: NoticeSuggestionItemProps) {
  const lines = suggestion.affectedLines.length > 0 ? suggestion.affectedLines.join(', ') : 'No detectamos líneas'

  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="font-medium">{suggestion.title}</p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary">{NOTICE_TYPE_LABELS[suggestion.type]}</Badge>
          <span>Publicada el {formatNoticeDate(suggestion.publishedAt)}</span>
          <span aria-hidden>·</span>
          <a
            href={suggestion.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
          >
            Ver nota
            <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </p>
        <p className="text-sm text-muted-foreground">Líneas detectadas: {lines}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button asChild size="sm">
          <Link to={getNewNoticeFromSuggestionPath(suggestion.id)}>
            <FilePlus2 aria-hidden />
            Crear aviso
          </Link>
        </Button>
        <Button variant="outline" size="sm" disabled={isDismissing} onClick={() => onDismiss(suggestion)}>
          <X aria-hidden />
          Descartar
        </Button>
      </div>
    </li>
  )
}
