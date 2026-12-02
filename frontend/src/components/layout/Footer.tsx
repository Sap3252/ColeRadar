import { Link } from 'react-router'
import { PATHS } from '@/routes/paths'

const LINK_CLASS = 'underline underline-offset-2 hover:text-foreground'

export function Footer() {
  return (
    <footer className="border-t px-4 py-4 text-center text-xs text-muted-foreground">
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
