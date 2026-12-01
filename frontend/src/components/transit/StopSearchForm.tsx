import { zodResolver } from '@hookform/resolvers/zod'
import { Search } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { z } from 'zod'
import { TextField } from '@/components/forms/TextField'
import { Button } from '@/components/ui/button'
import { getStopPath } from '@/routes/paths'

const stopSearchSchema = z.object({
  stopNumber: z.string().trim().regex(/^\d+$/, 'Ingresá solo el número de la parada, por ejemplo 2000'),
})

type StopSearchValues = z.infer<typeof stopSearchSchema>

/** RF-03: consultar una parada por su número, el que figura en el cartel de la parada. */
export function StopSearchForm() {
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<StopSearchValues>({ resolver: zodResolver(stopSearchSchema), defaultValues: { stopNumber: '' } })

  const onSubmit = ({ stopNumber }: StopSearchValues) => navigate(getStopPath(stopNumber))

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <TextField
        id="stopNumber"
        label="Número de parada"
        inputMode="numeric"
        autoComplete="off"
        placeholder="2000"
        description="Está en el cartel de la parada."
        registration={register('stopNumber')}
        error={errors.stopNumber}
      />
      <Button type="submit" className="sm:mt-6">
        <Search aria-hidden />
        Ver arribos
      </Button>
    </form>
  )
}
