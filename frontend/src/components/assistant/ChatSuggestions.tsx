import { AssistantAvatar } from './AssistantAvatar'
import { ASSISTANT_TOPICS } from './assistantTopics'

interface ChatSuggestionsProps {
  onSelect: (question: string) => void
}

/** Bienvenida de una conversación vacía, con preguntas de ejemplo para arrancar con un toque. */
export function ChatSuggestions({ onSelect }: ChatSuggestionsProps) {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <AssistantAvatar size="lg" />
        <p className="font-heading text-3xl leading-none font-bold">¿En qué te ayudo?</p>
        <p className="text-sm text-muted-foreground">Tocá una pregunta o escribí la tuya.</p>
      </div>
      <ul className="space-y-2">
        {ASSISTANT_TOPICS.map(({ Icon, example }) => (
          <li key={example}>
            <button
              type="button"
              className="flex w-full items-center gap-3 rounded-xl bg-card px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:border"
              onClick={() => onSelect(example)}
            >
              <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              {example}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
