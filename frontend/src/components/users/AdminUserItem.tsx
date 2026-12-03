import { ADMIN_ROLE, type AdminUser } from '@coleradar/shared'
import { MonitorSmartphone, ShieldCheck, ShieldOff } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { DOT_SEPARATED_LINE, DotSeparator } from '@/components/layout/DotSeparator'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { getUserSessionsPath } from '@/routes/paths'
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
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <p className="flex flex-wrap items-center gap-2 font-medium">
          <span className="truncate">{user.name}</span>
          <Badge variant={user.role === ADMIN_ROLE ? 'default' : 'secondary'}>{ROLE_LABELS[user.role]}</Badge>
          {isCurrentUser && <Badge variant="outline">Vos</Badge>}
        </p>
        <p className={cn(DOT_SEPARATED_LINE, 'text-sm text-muted-foreground')}>
          <span className="truncate">{user.email}</span>
          <DotSeparator />
          <span>Se registró el {formatJoinedAt(user.createdAt)}</span>
        </p>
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
