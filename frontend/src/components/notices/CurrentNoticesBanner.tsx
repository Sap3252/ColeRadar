import { MAX_LIMIT, type Notice } from '@coleradar/shared'
import { LoadingIndicator } from '@/components/feedback/LoadingIndicator'
import { SURFACE_LIST } from '@/components/layout/surfaces'
import { SECTION_TITLE } from '@/components/layout/typography'
import { Badge } from '@/components/ui/badge'
import { useListNoticesQuery } from '@/services/noticesApi'
import { isUrgentNotice, NOTICE_TYPE_LABELS } from './noticeLabels'
import { NoticeLines } from './NoticeLines'
import { formatNoticeDate } from './noticeStatus'
import { NoticeTypeIcon } from './NoticeTypeIcon'

interface CurrentNoticesBannerProps {
  /** Solo los avisos de esta línea, para la ficha de cada línea. Sin línea, se muestran todos. */
  line?: string
}

function NoticeBannerItem({ notice }: { notice: Notice }) {
  const until = notice.endsAt ? `Hasta ${formatNoticeDate(notice.endsAt)}` : 'Sin fecha de fin'

  return (
    <li className="flex gap-3 px-4 py-3.5">
      <NoticeTypeIcon type={notice.type} priority={notice.priority} />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="space-y-1">
          <Badge variant={isUrgentNotice(notice.priority) ? 'destructive' : 'secondary'}>
            {NOTICE_TYPE_LABELS[notice.type]}
          </Badge>
          <p className="leading-snug font-semibold">{notice.title}</p>
        </div>
        <NoticeLines lines={notice.affectedLines} />
        <p className="text-sm text-muted-foreground tabular-nums">{until}</p>
        <details className="text-sm">
          <summary className="w-fit cursor-pointer rounded-sm text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none">
            Ver detalle
          </summary>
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
    if (isLoading) return <LoadingIndicator message="Cargando avisos…" />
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
