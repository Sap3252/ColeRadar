import type { ComponentProps } from 'react'
import type { FieldError as FormError, UseFormRegisterReturn } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

interface TextFieldProps extends Omit<ComponentProps<typeof Input>, 'id' | keyof UseFormRegisterReturn> {
  id: string
  label: string
  registration: UseFormRegisterReturn
  // Solo se usa el mensaje: así sirve también para los campos que Zod convierte (por ejemplo, a número).
  error?: Pick<FormError, 'message'>
  /** Ayuda que se muestra debajo del campo. */
  description?: string
}

/** Campo de texto conectado a React Hook Form, con su etiqueta y el error de validación. */
export function TextField({
  id,
  label,
  registration,
  error,
  description,
  ...inputProps
}: TextFieldProps) {
  const isInvalid = Boolean(error)

  return (
    <Field data-invalid={isInvalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input id={id} aria-invalid={isInvalid} {...inputProps} {...registration} />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  )
}
