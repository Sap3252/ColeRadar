import { generatePath } from 'react-router'

// Las URLs quedan en español porque las ve el usuario.
export const PATHS = {
  home: '/',
  lines: '/lineas',
  places: '/lugares',
  login: '/ingresar',
  register: '/registro',
  admin: '/admin',
  adminPlaces: '/admin/lugares',
  adminNewPlace: '/admin/lugares/nuevo',
  adminEditPlace: '/admin/lugares/:id/editar',
} as const

export const getEditPlacePath = (id: string) => generatePath(PATHS.adminEditPlace, { id })
