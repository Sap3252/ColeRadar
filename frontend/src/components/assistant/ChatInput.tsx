import { chatMessageSchema } from '@coleradar/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { SendHorizontal } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

const chatInputSchema = z.object({ message: chatMessageSchema })
type ChatInputValues = z.infer<typeof chatInputSchema>

interface ChatInputProps {
  onSend: (message: string) => void
  /** Mientras el asistente responde no se puede mandar otra pregunta. */
  disabled: boolean
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChatInputValues>({
    resolver: zodResolver(chatInputSchema),
    defaultValues: { message: '' },
  })

  const onSubmit = ({ message }: ChatInputValues) => {
    if (disabled) return
    reset()
    onSend(message)
  }

  // Enter manda la pregunta, como en cualquier chat; Shift + Enter agrega un salto de línea.
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    void handleSubmit(onSubmit)()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-1">
      <div className="flex items-end gap-2">
        <Textarea
          rows={1}
          aria-label="Tu pregunta"
          placeholder="Preguntá algo, por ejemplo: ¿cuándo pasa el 101?"
          className="max-h-32 min-h-10 resize-none rounded-xl"
          aria-invalid={errors.message ? true : undefined}
          onKeyDown={handleKeyDown}
          {...register('message')}
        />
        <Button type="submit" size="icon-lg" className="rounded-full" aria-label="Enviar la pregunta" disabled={disabled}>
          <SendHorizontal />
        </Button>
      </div>
      {errors.message && <p className="text-xs text-destructive">{errors.message.message}</p>}
    </form>
  )
}
