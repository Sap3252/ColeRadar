import type { PlaceCategory } from '@coleradar/shared'
import {
  Building2,
  BusFront,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Trophy,
  type LucideIcon,
} from 'lucide-react'

/** Cada categoría con su ícono, para reconocerla de un vistazo y no solo por el texto. */
export const PLACE_CATEGORY_ICONS: Record<PlaceCategory, LucideIcon> = {
  salud: HeartPulse,
  educacion: GraduationCap,
  transporte: BusFront,
  cultura: Landmark,
  deporte: Trophy,
  gobierno: Building2,
  otro: MapPin,
}
