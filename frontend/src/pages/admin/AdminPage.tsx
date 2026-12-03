import { ChevronRight, MapPin, Megaphone, MonitorSmartphone, Users, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PATHS } from '@/routes/paths'

interface AdminSection {
  title: string
  description: string
  path: string
  icon: LucideIcon
}

// Cada sección del panel suma su entrada acá.
const ADMIN_SECTIONS: AdminSection[] = [
  {
    title: 'Avisos',
    description: 'Publicá, editá o dá de baja los desvíos, cortes, refuerzos y paros.',
    path: PATHS.adminNotices,
    icon: Megaphone,
  },
  {
    title: 'Lugares',
    description: 'Cargá, editá o dá de baja los lugares de interés.',
    path: PATHS.adminPlaces,
    icon: MapPin,
  },
  {
    title: 'Usuarios',
    description: 'Mirá quién se registró y elegí quién puede administrar.',
    path: PATHS.adminUsers,
    icon: Users,
  },
  {
    title: 'Sesiones',
    description: 'Mirá desde dónde está conectado cada usuario y cerrá las sesiones que no se reconozcan.',
    path: PATHS.adminSessions,
    icon: MonitorSmartphone,
  },
]

export function AdminPage() {
  return (
    <>
      <PageHeader title="Panel de administración" description="Elegí qué querés administrar." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {ADMIN_SECTIONS.map(({ title, description, path, icon: Icon }) => (
          <li key={path}>
            <Link to={path} className="group block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
              <Card className="transition-colors group-hover:bg-muted/50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Icon className="size-5 text-primary" aria-hidden />
                    {title}
                    <ChevronRight className="ml-auto size-4 text-muted-foreground" aria-hidden />
                  </CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  )
}
