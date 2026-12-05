import { ADMIN_ROLE, type AdminUser } from '@coleradar/shared'
import { MonitorSmartphone, ShieldCheck, ShieldOff } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { getUserSessionsPath } from '@/routes/paths'
import { UserInitials } from './UserInitials'
import { formatJoinedAt, ROLE_LABELS } from './userRoles'

interface AdminUserItemProps {
  user: AdminUser
  /** El admin que está usando el panel: no puede cambiarse el rol a sí mismo, pero sí ver sus sesiones. */
  isCurrentUser: boolean
  onChangeRole: (user: AdminUser) => void
}

function ChangeRoleButton({ user, onChangeRole }: Pick<AdminUserItemProps, 'user' | 'onChangeRole'>) {
  const isAdmin = user.role === ADMIN_ROLE
  const Icon = isAdmin ? ShieldOff : ShieldCheck
  return (
    <Button variant="outline" size="sm" onClick={() => onChangeRole(user)}>
      <Icon aria-hidden />
      {isAdmin ? 'Quitar admin' : 'Hacer admin'}
    </Button>
  )
}

export function AdminUserItem({ user, isCurrentUser, onChangeRole }: AdminUserItemProps) {
  const isAdmin = user.role === ADMIN_ROLE

  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 gap-3">
        <UserInitials name={user.name} />
        <div className="min-w-0 space-y-1">
          <p className="flex flex-wrap items-center gap-1.5">
            <Badge variant={isAdmin ? 'default' : 'secondary'}>
              {isAdmin && <ShieldCheck aria-hidden />}
              {ROLE_LABELS[user.role]}
            </Badge>
            {isCurrentUser && <Badge variant="outline">Vos</Badge>}
          </p>
          <p className="leading-snug font-semibold">{user.name}</p>
          <div className="text-sm text-muted-foreground">
            <p className="truncate">{user.email}</p>
            <p>Se registró el {formatJoinedAt(user.createdAt)}</p>
          </div>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {/* También en la fila propia: sirve para ver y cerrar las sesiones de otros dispositivos. */}
        <Button variant="outline" size="sm" asChild>
          <Link to={getUserSessionsPath(user.id)}>
            <MonitorSmartphone aria-hidden />
            Ver sesiones
          </Link>
        </Button>
        {!isCurrentUser && <ChangeRoleButton user={user} onChangeRole={onChangeRole} />}
      </div>
    </li>
  )
}
