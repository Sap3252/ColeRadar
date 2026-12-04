import { BusFront } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import { UserMenu } from '@/components/auth/UserMenu'
import { cn } from '@/lib/utils'
import { PATHS } from '@/routes/paths'
import { ASPHALT_SURFACE } from './surfaces'

const NAV_ITEMS = [
  { to: PATHS.home, label: 'Inicio' },
  { to: PATHS.lines, label: 'Líneas' },
  { to: PATHS.stops, label: 'Paradas' },
  { to: PATHS.places, label: 'Lugares' },
]

// La pestaña activa se marca con un subrayado ámbar pegado al borde inferior del encabezado.
const navLinkClassName = ({ isActive }: { isActive: boolean }) =>
  cn(
    'border-b-3 pt-1 pb-2 font-heading text-lg font-semibold transition-colors md:py-4',
    isActive
      ? 'border-signal text-asphalt-foreground'
      : 'border-transparent text-asphalt-foreground/65 hover:text-asphalt-foreground',
  )

export function Header() {
  return (
    <header className={ASPHALT_SURFACE}>
      {/* En el celular, logo y usuario arriba y la navegación abajo; desde md, todo en un renglón. */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 px-4">
        <Link to={PATHS.home} className="flex items-center gap-2 py-3 font-heading text-2xl font-extrabold">
          <BusFront className="size-6 text-signal" aria-hidden />
          ColeRadar
        </Link>
        <nav
          className="order-last flex w-full items-center gap-5 md:order-none md:w-auto md:flex-1"
          aria-label="Navegación principal"
        >
          {NAV_ITEMS.map(({ to, label }) => (
            // Solo el inicio se marca únicamente en su ruta; el resto también en sus detalles (/paradas/8277).
            <NavLink key={to} to={to} end={to === PATHS.home} className={navLinkClassName}>
              {label}
            </NavLink>
          ))}
        </nav>
        <UserMenu />
      </div>
    </header>
  )
}
