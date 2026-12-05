import { Star } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

/** Marca de lugar destacado, en el ámbar de la marca, como los destacados del mapa. */
export function FeaturedPlaceBadge() {
  return (
    <Badge className="bg-signal text-signal-foreground">
      <Star className="fill-current" aria-hidden />
      Destacado
    </Badge>
  )
}
