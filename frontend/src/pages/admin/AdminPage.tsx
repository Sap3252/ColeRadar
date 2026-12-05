import { MapPin, Megaphone, MonitorSmartphone, Sparkles, Users } from 'lucide-react'
import { AdminSectionCard } from '@/components/admin/AdminSectionCard'
import { PageHeader } from '@/components/layout/PageHeader'
import { Badge } from '@/components/ui/badge'
import { useAdminTotals } from '@/hooks/useAdminTotals'
import { PATHS } from '@/routes/paths'

function PendingSuggestionsNote({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <Badge className="bg-signal text-signal-foreground">
      <Sparkles aria-hidden />
      {count === 1 ? '1 sugerencia del Ente para revisar' : `${count} sugerencias del Ente para revisar`}
    </Badge>
  )
}

export function AdminPage() {
  const totals = useAdminTotals()

  return (
    <>
      <PageHeader title="Panel de administración" description="Elegí qué querés administrar." />
      <ul className="grid gap-4 sm:grid-cols-2">
        <li>
          <AdminSectionCard
            title="Avisos"
            description="Publicá, editá o dá de baja los desvíos, cortes, refuerzos y paros."
            path={PATHS.adminNotices}
            icon={Megaphone}
            total={totals.currentNotices}
            unit={{ one: 'vigente', other: 'vigentes' }}
            note={<PendingSuggestionsNote count={totals.pendingSuggestions} />}
          />
        </li>
        <li>
          <AdminSectionCard
            title="Lugares"
            description="Cargá, editá o dá de baja los lugares de interés."
            path={PATHS.adminPlaces}
            icon={MapPin}
            total={totals.places}
            unit={{ one: 'en el mapa', other: 'en el mapa' }}
          />
        </li>
        <li>
          <AdminSectionCard
            title="Usuarios"
            description="Mirá quién se registró y elegí quién puede administrar."
            path={PATHS.adminUsers}
            icon={Users}
            total={totals.users}
            unit={{ one: 'registrado', other: 'registrados' }}
          />
        </li>
        <li>
          <AdminSectionCard
            title="Sesiones"
            description="Mirá desde dónde está conectado cada usuario y cerrá las sesiones que no se reconozcan."
            path={PATHS.adminSessions}
            icon={MonitorSmartphone}
            total={totals.openSessions}
            unit={{ one: 'abierta', other: 'abiertas' }}
          />
        </li>
      </ul>
    </>
  )
}
