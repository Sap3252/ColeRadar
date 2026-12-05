import { Clock, MapPin, Navigation, TriangleAlert, type LucideIcon } from 'lucide-react'

export interface AssistantTopic {
  Icon: LucideIcon
  /** Qué sabe responder, para la invitación a ingresar. */
  label: string
  /** Una pregunta de ejemplo, para arrancar la conversación con un toque. */
  example: string
}

// Las preguntas que tiene que saber responder el asistente (plan de trabajo, sección Asistente LLM).
export const ASSISTANT_TOPICS: AssistantTopic[] = [
  { Icon: MapPin, label: 'Cuál es tu parada', example: '¿Cuál es mi parada? Estoy en Corrientes y Pellegrini' },
  { Icon: Clock, label: 'Cuándo pasa tu colectivo', example: '¿Cuándo pasa el 101 por Sabin y Avellaneda?' },
  {
    Icon: Navigation,
    label: 'Cómo llegar a un lugar',
    example: 'Voy al Hospital Centenario, ¿qué me conviene tomar?',
  },
  { Icon: TriangleAlert, label: 'Si hay paros o desvíos', example: '¿Hay paros o desvíos hoy?' },
]
