import { PLACE_CATEGORIES, type PlaceCategory } from '@coleradar/shared'
import { LayoutGrid, Search, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PLACE_CATEGORY_ICONS } from './placeIcons'

/** "" significa todas las categorías. */
export type CategoryFilter = PlaceCategory | ''

interface PlaceFiltersProps {
  search: string
  category: CategoryFilter
  onSearchChange: (search: string) => void
  onCategoryChange: (category: CategoryFilter) => void
}

interface CategoryOption {
  value: CategoryFilter
  label: string
  Icon: LucideIcon
}

const CATEGORY_OPTIONS: CategoryOption[] = [
  { value: '', label: 'Todas', Icon: LayoutGrid },
  ...PLACE_CATEGORIES.map((category) => ({
    value: category,
    label: PLACE_CATEGORY_LABELS[category],
    Icon: PLACE_CATEGORY_ICONS[category],
  })),
]

export function PlaceFilters({ search, category, onSearchChange, onCategoryChange }: PlaceFiltersProps) {
  return (
    <div className="space-y-3">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Buscar por nombre, por ejemplo «la Siberia»"
          aria-label="Buscar lugares"
          className="pl-8"
        />
      </div>
      {/* En el celular las categorías se deslizan de costado, de borde a borde de la pantalla, para no
          ocupar tres renglones; desde tablet entran en dos. La barra fina queda a la vista para que, en
          una ventana angosta con mouse, se note que hay más y se pueda arrastrar. */}
      <div
        role="group"
        aria-label="Filtrar por categoría"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:thin] sm:mx-0 sm:flex-wrap sm:px-0 sm:pb-0"
      >
        {CATEGORY_OPTIONS.map(({ value, label, Icon }) => {
          const isSelected = value === category
          return (
            <Button
              key={label}
              size="sm"
              variant={isSelected ? 'default' : 'outline'}
              aria-pressed={isSelected}
              className="shrink-0 rounded-full"
              onClick={() => onCategoryChange(value)}
            >
              <Icon aria-hidden />
              {label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}
