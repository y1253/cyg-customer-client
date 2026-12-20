import { Folder, FolderOpen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type BucketCounts, type BucketFilter } from '@/lib/name-files'
import { cn } from '@/lib/utils'
import { CountPills } from './CountPills'

/** A name's folder icon with its counts: the icon opens the folder, a count opens that list. */
export function FolderButton({
  name,
  counts,
  onOpen,
}: {
  name: string
  counts: BucketCounts
  onOpen: (bucket: BucketFilter) => void
}) {
  const { t } = useTranslation('ledger')
  const any = counts.related + counts.document + counts.error + counts.reading > 0
  const Icon = any ? FolderOpen : Folder
  return (
    <span className="inline-flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => onOpen(null)}
        title={t('files.openFolder', { name })}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-brand/10 hover:text-brand',
          counts.error > 0 ? 'text-red-600' : any ? 'text-brand' : 'text-muted-foreground/60',
        )}
      >
        <Icon className="size-4" />
      </button>
      <CountPills counts={counts} onPick={onOpen} />
    </span>
  )
}
