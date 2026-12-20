import { type ReactNode } from 'react'
import { type BucketCounts, type BucketFilter } from '@/lib/name-files'
import { cn } from '@/lib/utils'
import { FolderButton } from '../NameFiles/FolderButton'

/** step2 (2026-11-11): an entry above the names — Unsorted, or a bank account and its statements. */
export function SpecialRow({
  icon,
  tone,
  title,
  subtitle,
  counts,
  onOpen,
}: {
  icon: ReactNode
  tone: 'red' | 'green'
  title: string
  subtitle: string
  counts: BucketCounts
  onOpen: (filter: BucketFilter) => void
}) {
  return (
    <li className="flex list-none items-center gap-4 px-5 py-3">
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full',
          tone === 'red' ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700',
        )}
      >
        {icon}
      </span>
      <button type="button" onClick={() => onOpen(null)} className="min-w-0 flex-1 text-left">
        <p className="truncate font-medium text-[#0B1C2C] hover:text-brand hover:underline">{title}</p>
        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
      </button>
      <FolderButton name={title} counts={counts} onOpen={onOpen} />
    </li>
  )
}
