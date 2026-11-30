import { PLACE_CATEGORIES, type PlaceCategory } from '@coleradar/shared'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { PLACE_CATEGORY_LABELS } from './placeCategories'

/** "" significa todas las categorías. */
export type CategoryFilter = PlaceCategory | ''

interface PlaceFiltersProps {
  search: string
  category: CategoryFilter
  onSearchChange: (search: string) => void
  onCategoryChange: (category: CategoryFilter) => void
}

function isCategoryFilter(value: string): value is CategoryFilter {
  return value === '' || PLACE_CATEGORIES.some((category) => category === value)
}

export function PlaceFilters({ search, category, onSearchChange, onCategoryChange }: PlaceFiltersProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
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
      <NativeSelect
        value={category}
        onChange={(event) => {
          if (isCategoryFilter(event.target.value)) onCategoryChange(event.target.value)
        }}
        aria-label="Filtrar por categoría"
        className="w-full sm:w-48"
      >
        <NativeSelectOption value="">Todas las categorías</NativeSelectOption>
        {PLACE_CATEGORIES.map((placeCategory) => (
          <NativeSelectOption key={placeCategory} value={placeCategory}>
            {PLACE_CATEGORY_LABELS[placeCategory]}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  )
}
