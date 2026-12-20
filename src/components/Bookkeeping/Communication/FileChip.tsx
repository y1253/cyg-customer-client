import { FileText, Paperclip } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import i18n from '@/i18n'
import { openCommFile, type CommFile } from '@/api/communications'
import { Badge } from '@/components/ui/badge'
import { useBook } from '@/hooks/useBook'
import { cn } from '@/lib/utils'

type FileStatus =
  | 'MATCHED'
  | 'DONE'
  | 'UNMATCHED'
  | 'NEEDS_REVIEW'
  | 'UPLOADED'
  | 'PENDING'
  | 'PROCESSING'
  | 'FAILED'
  | 'DOCUMENT'
  | 'REMOVED'

const STATUS_TONE: Record<FileStatus, string> = {
  MATCHED: 'bg-emerald-50 text-emerald-700',
  DONE: 'bg-emerald-50 text-emerald-700',
  UNMATCHED: 'bg-amber-50 text-amber-700',
  NEEDS_REVIEW: 'bg-amber-50 text-amber-700',
  UPLOADED: 'bg-slate-100 text-slate-600',
  PENDING: 'bg-slate-100 text-slate-600',
  PROCESSING: 'bg-slate-100 text-slate-600',
  FAILED: 'bg-red-50 text-red-700',
  DOCUMENT: 'bg-sky-50 text-sky-800',
  REMOVED: 'bg-slate-100 text-slate-500',
}

const fileStatus = (s: string): { label: string; tone: string } | undefined =>
  s in STATUS_TONE
    ? { label: i18n.t(`books:comm.fileStatus.${s as FileStatus}`), tone: STATUS_TONE[s as FileStatus] }
    : undefined

export function FileChip({ f, own, onError }: { f: CommFile; own: boolean; onError: (msg: string) => void }) {
  const { t } = useTranslation(['books', 'common'])
  const { auth } = useBook()
  const status = fileStatus(f.status)
  const removed = f.status === 'REMOVED'
  const Icon = f.type === 'statement' ? FileText : Paperclip
  return (
    <button
      type="button"
      disabled={removed}
      onClick={() => openCommFile(auth, f).catch((e: Error) => onError(e.message))}
      className={cn(
        'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs',
        own ? 'bg-white/15 hover:bg-white/25' : 'bg-muted hover:bg-muted/70',
        removed && 'cursor-default opacity-70',
      )}
      title={removed ? t('comm.removed') : t('comm.openFile')}
    >
      <Icon className="size-4 shrink-0" />
      <span className={cn('min-w-0 flex-1 truncate font-medium', removed && 'line-through')}>{f.filename}</span>
      {status && <Badge className={cn('shrink-0 text-[10px]', status.tone)}>{status.label}</Badge>}
    </button>
  )
}
