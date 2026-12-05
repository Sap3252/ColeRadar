import { PageHeader } from '@/components/layout/PageHeader'
import { SURFACE } from '@/components/layout/surfaces'
import { NearbyStops } from '@/components/transit/NearbyStops'
import { StopSearchForm } from '@/components/transit/StopSearchForm'
import { cn } from '@/lib/utils'

export function StopsPage() {
  return (
    <>
      <PageHeader title="Paradas" description="Consultá cuánto falta para que llegue cada colectivo." />
      <div className="space-y-6 sm:space-y-8">
        {/* El formulario va en su bloque acá y no adentro de StopSearchForm, porque en una parada que no
            existe se muestra dentro del bloque del estado vacío. */}
        <section aria-label="Buscar una parada por su número" className={cn(SURFACE, 'max-w-2xl p-4')}>
          <StopSearchForm />
        </section>
        <NearbyStops />
      </div>
    </>
  )
}
