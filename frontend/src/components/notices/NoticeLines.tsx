import { LineBadge } from '@/components/transit/LineBadge'
import { useLineByName } from '@/hooks/useLineByName'

/** Las líneas afectadas por un aviso, cada una con su cartel. */
export function NoticeLines({ lines }: { lines: string[] }) {
  const lineByName = useLineByName()
  return (
    <div className="flex flex-wrap gap-1.5">
      {lines.map((line) => (
        <LineBadge key={line} name={line} color={lineByName.get(line)?.color} />
      ))}
    </div>
  )
}
