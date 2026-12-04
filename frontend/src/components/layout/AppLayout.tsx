import { Outlet, useMatch } from 'react-router'
import { AssistantWidget } from '@/components/assistant/AssistantWidget'
import { HomeHero } from '@/components/home/HomeHero'
import { Toaster } from '@/components/ui/sonner'
import { PATHS } from '@/routes/paths'
import { Footer } from './Footer'
import { Header } from './Header'

export function AppLayout() {
  const isHome = useMatch(PATHS.home) !== null

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="flex-1">
        {/* La bienvenida del inicio va de lado a lado, pegada al encabezado: por eso queda fuera del
            contenedor angosto de las páginas. */}
        {isHome && <HomeHero />}
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
          <Outlet />
        </div>
      </main>
      <Footer />
      <AssistantWidget />
      <Toaster richColors position="top-center" />
    </div>
  )
}
