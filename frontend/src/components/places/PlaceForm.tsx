import { PLACE_CATEGORIES } from '@coleradar/shared'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { FormErrorAlert } from '@/components/feedback/FormErrorAlert'
import { SubmitButton } from '@/components/forms/SubmitButton'
import { TextField } from '@/components/forms/TextField'
import { SURFACE } from '@/components/layout/surfaces'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { cn } from '@/lib/utils'
import { getApiErrorMessage, getApiErrorStatus } from '@/services/apiErrors'
import { PLACE_CATEGORY_LABELS } from './placeCategories'
import { PlaceImageField } from './PlaceImageField'
import {
  EMPTY_PLACE_FORM,
  placeFormSchema,
  type PlaceFormOutput,
  type PlaceFormValues,
} from './placeFormSchema'

interface PlaceFormProps {
  defaultValues?: PlaceFormValues
  submitLabel: string
  /** Guarda el lugar; si la API responde con error, el formulario lo muestra. */
  onSubmit: (values: PlaceFormOutput) => Promise<void>
}

const COORDINATES_HELP = 'En Google Maps: clic derecho sobre el lugar y copiá los dos números.'

export function PlaceForm({ defaultValues = EMPTY_PLACE_FORM, submitLabel, onSubmit }: PlaceFormProps) {
  const [serverError, setServerError] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    setError,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<PlaceFormValues, unknown, PlaceFormOutput>({
    resolver: zodResolver(placeFormSchema),
    defaultValues,
  })

  const submit = async (values: PlaceFormOutput) => {
    setServerError(null)
    try {
      await onSubmit(values)
    } catch (error) {
      // 409: el nombre ya lo usa otro lugar, así que el error va en ese campo.
      if (getApiErrorStatus(error) === 409) setError('name', { message: getApiErrorMessage(error) })
      else setServerError(getApiErrorMessage(error))
    }
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className={cn(SURFACE, 'p-4 sm:p-6')}>
      <FieldGroup>
        {serverError && <FormErrorAlert message={serverError} />}
        <TextField
          id="name"
          label="Nombre"
          placeholder="Monumento Nacional a la Bandera"
          registration={register('name')}
          error={errors.name}
        />
        <TextField
          id="aliases"
          label="Otros nombres (opcional)"
          placeholder="el Monumento, Monumento a la Bandera"
          description="Separados por coma. El asistente los usa para encontrar el lugar."
          registration={register('aliases')}
          error={errors.aliases}
        />
        <Field data-invalid={Boolean(errors.category)}>
          <FieldLabel htmlFor="category">Categoría</FieldLabel>
          <NativeSelect
            id="category"
            className="w-full"
            aria-invalid={Boolean(errors.category)}
            {...register('category')}
          >
            <NativeSelectOption value="" disabled>
              Elegí una categoría
            </NativeSelectOption>
            {PLACE_CATEGORIES.map((category) => (
              <NativeSelectOption key={category} value={category}>
                {PLACE_CATEGORY_LABELS[category]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <FieldError errors={[errors.category]} />
        </Field>
        <TextField
          id="address"
          label="Dirección"
          placeholder="Santa Fe 581"
          autoComplete="off"
          registration={register('address')}
          error={errors.address}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="lat"
            label="Latitud"
            placeholder="-32.9476"
            registration={register('lat')}
            error={errors.lat}
          />
          <TextField
            id="lng"
            label="Longitud"
            placeholder="-60.6308"
            description={COORDINATES_HELP}
            registration={register('lng')}
            error={errors.lng}
          />
        </div>
        <PlaceImageField control={control} trigger={trigger} />
        <Controller
          name="featured"
          control={control}
          render={({ field }) => (
            <Field orientation="horizontal">
              <Checkbox
                id="featured"
                checked={field.value ?? false}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
              />
              <FieldLabel htmlFor="featured">Destacado en la vista pública</FieldLabel>
            </Field>
          )}
        />
        <SubmitButton isSubmitting={isSubmitting}>{submitLabel}</SubmitButton>
      </FieldGroup>
    </form>
  )
}
