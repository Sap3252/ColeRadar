import { generatePath } from 'react-router'

// Las URLs quedan en español porque las ve el usuario.
export const PATHS = {
  home: '/',
  lines: '/lineas',
  line: '/lineas/:id',
  places: '/lugares',
  stops: '/paradas',
  stop: '/paradas/:id',
  planner: '/como-llego',
  privacy: '/privacidad',
  login: '/ingresar',
  register: '/registro',
  admin: '/admin',
  adminPlaces: '/admin/lugares',
  adminNewPlace: '/admin/lugares/nuevo',
  adminEditPlace: '/admin/lugares/:id/editar',
  adminDeactivatedPlaces: '/admin/lugares/dados-de-baja',
  adminNotices: '/admin/avisos',
  adminNewNotice: '/admin/avisos/nuevo',
  adminEditNotice: '/admin/avisos/:id/editar',
  adminDeactivatedNotices: '/admin/avisos/dados-de-baja',
  adminUsers: '/admin/usuarios',
  adminSessions: '/admin/sesiones',
} as const

/** Parámetro de la URL del planificador con el id del lugar de destino. */
export const PLANNER_DESTINATION_PARAM = 'destino'

/** Parámetro de la ficha de línea con la parada desde la que se llegó: se resalta y se elige su sentido. */
export const LINE_STOP_PARAM = 'parada'

/** Parámetro del alta de aviso con la sugerencia del Ente desde la que se arma el borrador. */
export const NOTICE_SUGGESTION_PARAM = 'sugerencia'

/** Parámetro del listado de sesiones con el id del usuario: muestra solo las suyas. */
export const SESSIONS_USER_PARAM = 'usuario'

export const getLinePath =(id: string, fromStopId?: string) => {
  const path = generatePath(PATHS.line, { id })
  return fromStopId ? `${path}?${new URLSearchParams({ [LINE_STOP_PARAM]: fromStopId })}` : path
}
export const getStopPath = (id: string) => generatePath(PATHS.stop, { id })
export const getEditPlacePath = (id: string) => generatePath(PATHS.adminEditPlace, { id })
export const getEditNoticePath = (id: string) => generatePath(PATHS.adminEditNotice, { id })
export const getNewNoticeFromSuggestionPath = (suggestionId: string) =>
  `${PATHS.adminNewNotice}?${new URLSearchParams({ [NOTICE_SUGGESTION_PARAM]: suggestionId })}`

export const getUserSessionsPath = (userId: string) =>
  `${PATHS.adminSessions}?${new URLSearchParams({ [SESSIONS_USER_PARAM]: userId })}`

export const getPlannerPath =(destinationPlaceId: string) =>
  `${PATHS.planner}?${new URLSearchParams({ [PLANNER_DESTINATION_PARAM]: destinationPlaceId })}`
