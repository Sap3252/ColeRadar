// Cómo se muestra una sesión en el panel. El navegador manda su userAgent como un texto largo, por
// ejemplo "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... Chrome/131.0 Safari/537.36": se resume en
// "Chrome en Windows", que alcanza para reconocer el dispositivo sin sumar una librería.

interface UserAgentPattern {
  name: string
  pattern: RegExp
}

// El orden importa: Edge y Opera también dicen "Chrome", y casi todos dicen "Safari".
const BROWSERS: UserAgentPattern[] = [
  { name: 'Edge', pattern: /Edg(e|A|iOS)?\// },
  { name: 'Opera', pattern: /OPR\/|Opera/ },
  { name: 'Samsung Internet', pattern: /SamsungBrowser\// },
  { name: 'Firefox', pattern: /Firefox\/|FxiOS\// },
  { name: 'Chrome', pattern: /Chrome\/|CriOS\// },
  { name: 'Safari', pattern: /Safari\// },
]

// Android dice también "Linux", y iOS dice "like Mac OS X": van antes.
const SYSTEMS: UserAgentPattern[] = [
  { name: 'Android', pattern: /Android/ },
  { name: 'iPhone', pattern: /iPhone|iPod/ },
  { name: 'iPad', pattern: /iPad/ },
  { name: 'Windows', pattern: /Windows/ },
  { name: 'ChromeOS', pattern: /CrOS/ },
  { name: 'macOS', pattern: /Mac OS X|Macintosh/ },
  { name: 'Linux', pattern: /Linux/ },
]

const MOBILE_SYSTEMS = new Set(['Android', 'iPhone', 'iPad'])
const UNKNOWN_DEVICE = 'Dispositivo desconocido'

const findName = (userAgent: string, patterns: UserAgentPattern[]) =>
  patterns.find(({ pattern }) => pattern.test(userAgent))?.name

export interface DeviceDescription {
  label: string
  isMobile: boolean
}

/** Navegador y sistema de la sesión, por ejemplo "Chrome en Windows". */
export function describeDevice(userAgent: string | null): DeviceDescription {
  if (!userAgent) return { label: UNKNOWN_DEVICE, isMobile: false }

  const browser = findName(userAgent, BROWSERS)
  const system = findName(userAgent, SYSTEMS)
  const isMobile = system !== undefined && MOBILE_SYSTEMS.has(system)
  if (browser && system) return { label: `${browser} en ${system}`, isMobile }
  return { label: browser ?? system ?? UNKNOWN_DEVICE, isMobile }
}

const startedAtFormatter = new Intl.DateTimeFormat('es-AR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  hourCycle: 'h23',
})
const expiresAtFormatter = new Intl.DateTimeFormat('es-AR', { dateStyle: 'medium' })

export const formatStartedAt = (isoDate: string) => startedAtFormatter.format(new Date(isoDate))
export const formatExpiresAt = (isoDate: string) => expiresAtFormatter.format(new Date(isoDate))
