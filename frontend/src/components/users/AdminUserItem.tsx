import { ADMIN_ROLE, type AdminUser } from '@coleradar/shared'
import { ShieldCheck, ShieldOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatJoinedAt, ROLE_LABELS } from './userRoles'

interface AdminUserItemProps {
  user: AdminUser
  /** El admin que está usando el panel: no puede cambiarse el rol a sí mismo. */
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
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="truncate">{user.email}</span>
          <span aria-hidden>·</span>
          <span>Se registró el {formatJoinedAt(user.createdAt)}</span>
        </p>
      </div>
      {!isCurrentUser && (
        <div className="flex shrink-0 gap-2">
          <ChangeRoleButton user={user} onChangeRole={onChangeRole} />
        </div>
      )}
    </li>
  )
}
