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
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        {/* El userAgent completo queda a mano, pasando el mouse, por si el resumen no alcanza. */}
        <p className="flex flex-wrap items-center gap-2 font-medium" title={session.userAgent ?? undefined}>
          <DeviceIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          <span>{label}</span>
          {session.isCurrent && <Badge variant="outline">Esta sesión</Badge>}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="truncate">{session.user.name}</span>
          {session.user.email && (
            <>
              <span aria-hidden>·</span>
              <span className="truncate text-muted-foreground">{session.user.email}</span>
            </>
          )}
        </p>
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          <span>Entró el {formatStartedAt(session.createdAt)}</span>
          <span aria-hidden>·</span>
          <span>Vence el {formatExpiresAt(session.expiresAt)}</span>
          {session.ipAddress && (
            <>
              <span aria-hidden>·</span>
              <span>IP {session.ipAddress}</span>
            </>
          )}
        </p>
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
