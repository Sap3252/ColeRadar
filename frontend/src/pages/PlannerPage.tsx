import { PageHeader } from '@/components/layout/PageHeader'

// El planificador llega en el paso de transporte; mientras tanto el botón "Cómo llego" ya tiene a dónde ir.
export function PlannerPage() {
  return (
    <PageHeader
      title="Cómo llego"
      description="Próximamente: el planificador te va a decir qué colectivo tomar para llegar a tu destino."
    />
  )
}
