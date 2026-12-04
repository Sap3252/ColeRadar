import { MAX_LIMIT, type Notice } from '@coleradar/shared'
import { Info, LoaderCircle, TriangleAlert } from 'lucide-react'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useListNoticesQuery } from '@/services/noticesApi'
import { NOTICE_TYPE_LABELS } from './noticeLabels'
import { formatNoticeDate } from './noticeStatus'

/** Desde esta prioridad el aviso se resalta como urgente. */
const URGENT_PRIORITY = 4

interface CurrentNoticesBannerProps {
  /** Solo los avisos de esta línea, para la ficha de cada línea. Sin línea, se muestran todos. */
  line?: string
}

function NoticeBannerItem({ notice }: { notice: Notice }) {
  const isUrgent = notice.priority >= URGENT_PRIORITY
  const Icon = isUrgent ? TriangleAlert : Info
  const until = notice.endsAt ? `Hasta ${formatNoticeDate(notice.endsAt)}` : 'Sin fecha de fin'

  return (
    <li className={cn('flex gap-3 p-4', isUrgent && 'bg-destructive/5')}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', isUrgent ? 'text-destructive' : 'text-warning')} aria-hidden />
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          <span>{notice.title}</span>
          <Badge variant={isUrgent ? 'destructive' : 'secondary'}>{NOTICE_TYPE_LABELS[notice.type]}</Badge>
        </p>
        <p className="text-sm text-muted-foreground">
          {notice.affectedLines.join(', ')} · {until}
        </p>
        <details className="text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Ver detalle</summary>
          <p className="mt-1 whitespace-pre-line">{notice.description}</p>
        </details>
      </div>
    </li>
  )
}

/** Avisos vigentes ahora (desvíos, cortes, paros…), del más urgente al menos urgente. */
export function CurrentNoticesBanner({ line }: CurrentNoticesBannerProps) {
  const { data, isLoading, isError } = useListNoticesQuery({ current: true, line, limit: MAX_LIMIT })

  const renderContent = () => {
    // El backend gratis de Render tarda hasta un minuto en despertar: sin este aviso parecería roto.
    if (isLoading) {
      return (
        <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Cargando avisos…
        </p>
      )
    }
    // Si falla, se avisa sin romper la página (el resto de la app sigue funcionando).
    if (isError || !data) {
      return <p className="text-sm text-muted-foreground">No pudimos cargar los avisos en este momento.</p>
    }
    if (data.data.length === 0) {
      return <p className="text-sm text-muted-foreground">No hay avisos vigentes: el servicio funciona con normalidad.</p>
    }
    return (
      <ul className={SURFACE_LIST}>
        {data.data.map((notice) => (
          <NoticeBannerItem key={notice.id} notice={notice} />
        ))}
      </ul>
    )
  }

  return (
    <section aria-labelledby="current-notices-title" className="space-y-3">
      <h2 id="current-notices-title" className={SECTION_TITLE}>
        Avisos vigentes
      </h2>
      {renderContent()}
    </section>
  )
}
