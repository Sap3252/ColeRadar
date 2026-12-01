import { PageHeader } from '@/components/layout/PageHeader'
import { StopSearchForm } from '@/components/transit/StopSearchForm'

export function StopsPage() {
  return (
    <>
      <PageHeader title="Paradas" description="Consultá cuánto falta para que llegue cada colectivo." />
      <StopSearchForm />
    </>
  )
}
