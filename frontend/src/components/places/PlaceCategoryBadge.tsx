import type { PlaceCategory } from '@coleradar/shared'
import { Badge } from '@/components/ui/badge'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PLACE_CATEGORY_ICONS } from './placeIcons'

interface PlaceCategoryBadgeProps {
  category: PlaceCategory
  className?: string
}

/** Categoría del lugar con su ícono. */
export function PlaceCategoryBadge({ category, className }: PlaceCategoryBadgeProps) {
  const Icon = PLACE_CATEGORY_ICONS[category]
  return (
    <Badge variant="secondary" className={className}>
      <Icon aria-hidden />
      {PLACE_CATEGORY_LABELS[category]}
    </Badge>
  )
}
