import { type ReactNode } from 'react'
import { FileText, ImageIcon, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { formatBytes } from '@/lib/portal-format'

export function RequestFileChip({
  name,
  mime,
  size,
  onOpen,
  onRemove,
}: {
  name: string
  mime: string
  size: number
  onOpen?: () => void
  onRemove?: () => void
}) {
  const { t } = useTranslation('dashboard')
  const Icon = mime.startsWith('image/') ? ImageIcon : FileText
  const label: ReactNode = (
    <>
      <Icon className="size-3.5 shrink-0 text-muted-foreground" />
      <span className="truncate">{name}</span>
      <span className="shrink-0 text-muted-foreground">{formatBytes(size)}</span>
    </>
  )
  return (
    <span className="inline-flex max-w-full items-center gap-1 rounded-md border bg-slate-50 py-0.5 pr-1 pl-2 text-xs">
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          title={t('requests.files.open', { name })}
          className="inline-flex min-w-0 items-center gap-1 hover:underline"
        >
          {label}
        </button>
      ) : (
        <span className="inline-flex min-w-0 items-center gap-1">{label}</span>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={t('requests.files.remove', { name })}
          title={t('requests.files.remove', { name })}
          className="rounded p-0.5 text-muted-foreground hover:bg-slate-200 hover:text-destructive"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  )
}
