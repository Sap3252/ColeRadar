import { PageHeader } from '@/components/layout/PageHeader'
import { CurrentNoticesBanner } from '@/components/notices/CurrentNoticesBanner'

export function HomePage() {
  return (
    <>
      <PageHeader
        title="ColeRadar"
        description="Líneas, recorridos, paradas y arribos de los colectivos de Rosario."
      />
      <CurrentNoticesBanner />
    </>
  )
}
