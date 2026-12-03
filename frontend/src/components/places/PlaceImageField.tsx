import { ACCEPTED_IMAGE_TYPES, MAX_IMAGE_MEGABYTES } from '@coleradar/shared'
import { Trash2 } from 'lucide-react'
import { useRef, type ChangeEvent } from 'react'
import { useController, type Control, type UseFormTrigger } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useFilePreview } from '@/hooks/useFilePreview'
import type { PlaceFormOutput, PlaceFormValues } from './placeFormSchema'

interface PlaceImageFieldProps {
  control: Control<PlaceFormValues, unknown, PlaceFormOutput>
  trigger: UseFormTrigger<PlaceFormValues>
}

const IMAGE_HELP = `JPG, PNG o WebP de hasta ${MAX_IMAGE_MEGABYTES} MB. Se sube al guardar el lugar.`

/** Imagen del lugar: muestra la guardada o la elegida, y deja reemplazarla o quitarla. */
export function PlaceImageField({ control, trigger }: PlaceImageFieldProps) {
  const { field: fileField, fieldState } = useController({ control, name: 'imageFile' })
  const { field: savedUrlField } = useController({ control, name: 'imageUrl' })
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [selectedUrl, showSelectedFile] = useFilePreview()

  // Un archivo que no es imagen no se puede mostrar: mientras tanto queda la imagen guardada.
  const previewUrl = (!fieldState.invalid && selectedUrl) || savedUrlField.value

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null
    fileField.onChange(file)
    showSelectedFile(file)
    // Se valida enseguida, sin esperar a guardar, para avisar si pesa mucho o no es una imagen.
    await trigger('imageFile')
  }

  const handleRemove = () => {
    fileField.onChange(null)
    showSelectedFile(null)
    savedUrlField.onChange(undefined)
    // El input de archivo no se controla desde React: se vacía a mano para poder elegir el mismo de nuevo.
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor="image">Imagen (opcional)</FieldLabel>
      {previewUrl && (
        <img src={previewUrl} alt="Vista previa de la imagen del lugar" className="aspect-video w-full rounded-lg border object-cover" />
      )}
      <Input
        id="image"
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        aria-invalid={fieldState.invalid}
        ref={(element) => {
          inputRef.current = element
          fileField.ref(element)
        }}
        name={fileField.name}
        onBlur={fileField.onBlur}
        onChange={handleChange}
      />
      <FieldDescription>{IMAGE_HELP}</FieldDescription>
      <FieldError errors={[fieldState.error]} />
      {(previewUrl || fileField.value) && (
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={handleRemove}>
          <Trash2 aria-hidden />
          Quitar imagen
        </Button>
      )}
    </Field>
  )
}
