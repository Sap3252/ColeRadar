import { CurrentNoticesBanner } from '@/components/notices/CurrentNoticesBanner'
import { NearbyStops } from '@/components/transit/NearbyStops'

// El título y el acceso al planificador están en la bienvenida (HomeHero), que arma AppLayout.
export function HomePage() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <NearbyStops />
      <CurrentNoticesBanner />
    </div>
  )
}
