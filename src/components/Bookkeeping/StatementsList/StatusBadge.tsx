import { useTranslation } from 'react-i18next'
import { AlertCircle, AlertTriangle, CheckCircle2, Clock, FileClock, Loader2 } from 'lucide-react'
import { type Statement } from '@/api/bookkeeping/statements'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

// The check against the bank's own totals happens on the server and is kept there; the
// customer only sees the outcome — Done, or Needs review with the reason.
export function StatusBadge({ s }: { s: Statement }) {
  const { t } = useTranslation(['books', 'common'])
  // step2: a problem is named instead of "Done" / "Needs review".
  if (s.problem) {
    const soft = s.problem.kind === 'NO_BALANCES' || s.problem.kind === 'OTHER'
    return (
      <Badge
        className={cn(
          'gap-1 ring-1',
          soft ? 'bg-amber-50 text-amber-800 ring-amber-600/25' : 'bg-red-50 text-red-700 ring-red-600/20',
        )}
      >
        {soft ? <AlertTriangle className="size-3" /> : <AlertCircle className="size-3" />} {s.problem.title}
        {(s.errors?.length ?? 0) > 1 && <span className="opacity-75">+{s.errors!.length - 1}</span>}
      </Badge>
    )
  }
  if (s.status === 'DONE') {
    return (
      <Badge className="gap-1 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
        <CheckCircle2 className="size-3" /> {t('statements.status.done')}
      </Badge>
    )
  }
  if (s.status === 'NEEDS_REVIEW') {
    return (
      <Badge className="gap-1 bg-amber-50 text-amber-800 ring-1 ring-amber-600/25">
        <AlertTriangle className="size-3" /> {t('statements.status.needsReview')}
      </Badge>
    )
  }
  if (s.status === 'FAILED') {
    return (
      <Badge className="gap-1 bg-red-50 text-red-700 ring-1 ring-red-600/20">
        <AlertCircle className="size-3" /> {t('statements.status.failed')}
      </Badge>
    )
  }
  if (s.status === 'UPLOADED') {
    return (
      <Badge className="gap-1 bg-slate-100 text-slate-600 ring-1 ring-slate-500/15">
        <FileClock className="size-3" /> {t('statements.status.notRead')}
      </Badge>
    )
  }
  if (s.status === 'PROCESSING') {
    return (
      <Badge className="gap-1 bg-brand/10 text-brand ring-1 ring-brand/25">
        <Loader2 className="size-3 animate-spin" /> {t('statements.status.reading')}
      </Badge>
    )
  }
  return (
    <Badge className="gap-1 bg-slate-100 text-slate-600 ring-1 ring-slate-500/15">
      <Clock className="size-3" /> {t('statements.status.queued')}
    </Badge>
  )
}
