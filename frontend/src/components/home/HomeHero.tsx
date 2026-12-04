import { Link } from 'react-router'
import { ASPHALT_SURFACE } from '@/components/layout/surfaces'
import { Button } from '@/components/ui/button'
import { PATHS } from '@/routes/paths'

/** Bienvenida del inicio: sigue el fondo del encabezado y lleva al planificador. */
export function HomeHero() {
  return (
    <section aria-labelledby="home-title" className={ASPHALT_SURFACE}>
      <div className="mx-auto max-w-5xl space-y-3 px-4 pt-6 pb-8 sm:pt-10 sm:pb-12">
        <h1 id="home-title" className="font-heading text-5xl leading-none font-bold sm:text-6xl">
          ¿A dónde vas?
        </h1>
        <p className="text-asphalt-foreground/75">Te decimos qué colectivo tomar y cuánto falta.</p>
        {/* El único botón ámbar de la app: es la acción principal del inicio. */}
        <Button
          asChild
          className="mt-3 h-12 w-full bg-signal px-8 font-heading text-xl font-bold text-signal-foreground hover:bg-signal/90 sm:w-auto"
        >
          <Link to={PATHS.planner}>Cómo llego</Link>
        </Button>
      </div>
    </section>
  )
}
