import { Outlet } from 'react-router'
import { AssistantWidget } from '@/components/assistant/AssistantWidget'
import { Toaster } from '@/components/ui/sonner'
import { Footer } from './Footer'
import { Header } from './Header'

export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>
      <Footer />
      <AssistantWidget />
      <Toaster richColors position="top-center" />
    </div>
  )
}
