import { Button } from '@/components/ui/button'

// Las preguntas que tiene que saber responder el asistente (plan de trabajo, sección Asistente LLM).
const SUGGESTIONS = [
  '¿Cuál es mi parada? Estoy en Corrientes y Pellegrini',
  '¿Cuándo pasa el 101 por Sabin y Avellaneda?',
  'Voy al Hospital Centenario, ¿qué me conviene tomar?',
  '¿Hay paros o desvíos hoy?',
]

interface ChatSuggestionsProps {
  onSelect: (question: string) => void
}

export function ChatSuggestions({ onSelect }: ChatSuggestionsProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Preguntame cuál es tu parada, cuándo pasa tu colectivo, cómo llegar a un lugar o si hay desvíos. Por ejemplo:
      </p>
      <ul className="flex flex-col gap-2">
        {SUGGESTIONS.map((question) => (
          <li key={question}>
            <Button
              variant="outline"
              className="h-auto w-full justify-start py-2 text-left whitespace-normal"
              onClick={() => onSelect(question)}
            >
              {question}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}
