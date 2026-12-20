import { useTranslation } from 'react-i18next'
import { ChevronRight } from 'lucide-react'

export function Breadcrumb({
  root,
  path,
  onGo,
}: {
  root: string
  path: Array<{ id: number; title: string }>
  onGo: (id: number | null) => void
}) {
  const { t } = useTranslation(['ledger', 'common'])
  if (!path.length) return null
  return (
    <nav aria-label={t('move.folder')} className="flex flex-wrap items-center gap-1 text-sm">
      <button type="button" onClick={() => onGo(null)} className="text-brand hover:underline">
        {root}
      </button>
      {path.map((f, i) => (
        <span key={f.id} className="flex items-center gap-1">
          <ChevronRight className="size-3.5 text-muted-foreground" />
          {i === path.length - 1 ? (
            <span className="font-medium text-[#0B1C2C]">{f.title}</span>
          ) : (
            <button type="button" onClick={() => onGo(f.id)} className="text-brand hover:underline">
              {f.title}
            </button>
          )}
        </span>
      ))}
    </nav>
  )
}
