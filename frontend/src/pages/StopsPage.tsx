import { PageHeader } from '@/components/layout/PageHeader'
import { NearbyStops } from '@/components/transit/NearbyStops'
import { StopSearchForm } from '@/components/transit/StopSearchForm'

export function StopsPage() {
  return (
    <>
      <PageHeader title="Paradas" description="Consultá cuánto falta para que llegue cada colectivo." />
      <div className="space-y-10">
        <StopSearchForm />
        <NearbyStops />
      </div>
    </>
  )
}
