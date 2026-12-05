import type { AdminSession } from '@coleradar/shared'
import { LogOut, Monitor, Smartphone } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { describeDevice, formatExpiresAt, formatStartedAt } from './sessionFormat'

interface AdminSessionItemProps {
  session: AdminSession
  onRevoke: (session: AdminSession) => void
}

export function AdminSessionItem({ session, onRevoke }: AdminSessionItemProps) {
  const { label, isMobile } = describeDevice(session.userAgent)
  const DeviceIcon = isMobile ? Smartphone : Monitor

  return (
    <li className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
          <DeviceIcon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 space-y-1">
          {session.isCurrent && (
            <p>
              <Badge>Esta sesión</Badge>
            </p>
          )}
          {/* El userAgent completo queda a mano, pasando el mouse, por si el resumen no alcanza. */}
          <p className="leading-snug font-semibold" title={session.userAgent ?? undefined}>
            {label}
          </p>
          <div className="text-sm">
            <p className="truncate">{session.user.name}</p>
            {session.user.email && <p className="truncate text-muted-foreground">{session.user.email}</p>}
          </div>
          <div className="text-sm text-muted-foreground tabular-nums">
            <p>Entró el {formatStartedAt(session.createdAt)}</p>
            <p>Vence el {formatExpiresAt(session.expiresAt)}</p>
            {session.ipAddress && <p>IP {session.ipAddress}</p>}
          </div>
        </div>
      </div>
      {/* La sesión propia se cierra con "Salir", y el backend no deja cerrarla desde acá. */}
      {!session.isCurrent && (
        <div className="flex shrink-0 gap-2">
          <Button variant="outline" size="sm" onClick={() => onRevoke(session)}>
            <LogOut aria-hidden />
            Cerrar sesión
          </Button>
        </div>
      )}
    </li>
  )
}
