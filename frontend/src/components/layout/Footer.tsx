import { Link } from 'react-router'
import { PATHS } from '@/routes/paths'

const LINK_CLASS = 'underline underline-offset-2 hover:text-foreground'

export function Footer() {
  return (
    // En el celular, el espacio de abajo deja que el texto suba por encima del botón flotante del asistente.
    <footer className="space-y-1 border-t px-4 py-6 text-center text-sm text-muted-foreground max-sm:pb-24">
      <p>Datos de transporte: Municipalidad de Rosario</p>
      <p>
        Mapa ©{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className={LINK_CLASS}
        >
          OpenStreetMap
        </a>
      </p>
      <p>
        <Link to={PATHS.privacy} className={LINK_CLASS}>
          Política de privacidad
        </Link>
      </p>
    </footer>
  )
}
