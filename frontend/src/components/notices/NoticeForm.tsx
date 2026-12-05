import { NOTICE_TYPES } from '@coleradar/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { FormErrorAlert } from '@/components/feedback/FormErrorAlert'
import { SURFACE } from '@/components/layout/surfaces'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { TextField } from '@/components/forms/TextField'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { getApiErrorMessage } from '@/services/apiErrors'
import { NOTICE_TYPE_LABELS, PRIORITY_OPTIONS } from './noticeLabels'
import { NoticeLocationField } from './NoticeLocationField'
import {
  EMPTY_NOTICE_FORM,
  noticeFormSchema,
  type NoticeFormOutput,
  type NoticeFormValues,
} from './noticeFormSchema'

interface NoticeFormProps {
  defaultValues?: NoticeFormValues
  submitLabel: string
  /** Lugar que nombra el desvío del Ente, si el aviso sale de una sugerencia (ver NoticeLocationField). */
  placeHint?: string
  /** Guarda el aviso; si la API responde con error, el formulario lo muestra. */
  onSubmit: (values: NoticeFormOutput) => Promise<void>
}

const LINES_HELP = 'Separadas por coma, tal como las publica la Municipalidad.'

export function NoticeForm({
  defaultValues = EMPTY_NOTICE_FORM,
  submitLabel,
  placeHint,
  onSubmit,
}: NoticeFormProps) {
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<NoticeFormValues, unknown, NoticeFormOutput>({
    resolver: zodResolver(noticeFormSchema),
    defaultValues,
  })

  const submit = async (values: NoticeFormOutput) => {
    setServerError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className={cn(SURFACE, 'p-4 sm:p-6')}>
      <FieldGroup>
        {serverError && <FormErrorAlert message={serverError} />}
        <TextField
          id="title"
          label="Título"
          placeholder="Desvío por obras en Bv. Oroño"
          autoComplete="off"
          registration={register('title')}
          error={errors.title}
        />
        <Field data-invalid={Boolean(errors.description)}>
          <FieldLabel htmlFor="description">Descripción</FieldLabel>
          <Textarea
            id="description"
            rows={4}
            placeholder="Qué pasa, por dónde circulan los colectivos y qué paradas quedan sin servicio."
            aria-invalid={Boolean(errors.description)}
            {...register('description')}
          />
          <FieldError errors={[errors.description]} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.type)}>
            <FieldLabel htmlFor="type">Tipo</FieldLabel>
            <NativeSelect id="type" className="w-full" aria-invalid={Boolean(errors.type)} {...register('type')}>
              <NativeSelectOption value="" disabled>
                Elegí un tipo
              </NativeSelectOption>
              {NOTICE_TYPES.map((type) => (
                <NativeSelectOption key={type} value={type}>
                  {NOTICE_TYPE_LABELS[type]}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldError errors={[errors.type]} />
          </Field>
          <Field data-invalid={Boolean(errors.priority)}>
            <FieldLabel htmlFor="priority">Prioridad</FieldLabel>
            <NativeSelect
              id="priority"
              className="w-full"
              aria-invalid={Boolean(errors.priority)}
              {...register('priority')}
            >
              {PRIORITY_OPTIONS.map(({ value, label }) => (
                <NativeSelectOption key={value} value={value}>
                  {label}
                </NativeSelectOption>
              ))}
            </NativeSelect>
            <FieldDescription>Los más urgentes se muestran primero.</FieldDescription>
            <FieldError errors={[errors.priority]} />
          </Field>
        </div>
        <TextField
          id="affectedLines"
          label="Líneas afectadas"
          placeholder="101 NEGRO, 143 136 137 ROJO"
          autoComplete="off"
          description={LINES_HELP}
          registration={register('affectedLines')}
          error={errors.affectedLines}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="startsAt"
            label="Empieza"
            type="datetime-local"
            registration={register('startsAt')}
            error={errors.startsAt}
          />
          <TextField
            id="endsAt"
            label="Termina (opcional)"
            type="datetime-local"
            description="Vacío si todavía no se sabe."
            registration={register('endsAt')}
            error={errors.endsAt}
          />
        </div>
        <Controller
          name="location"
          control={control}
          render={({ field, fieldState }) => (
            <NoticeLocationField
              value={field.value}
              onChange={field.onChange}
              placeHint={placeHint}
              error={fieldState.error}
            />
          )}
        />
        <SubmitButton isSubmitting={isSubmitting}>{submitLabel}</SubmitButton>
      </FieldGroup>
    </form>
  )
}
