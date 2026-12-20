import { useTranslation } from 'react-i18next'
import { AlertCircle, CheckCircle2, Clock, Loader2, Mail, SearchX } from 'lucide-react'
import { type Attachment } from '@/api/attachments'
import { Badge } from '@/components/ui/badge'

export function AttachmentStatusBadge({ a }: { a: Attachment }) {
  const { t } = useTranslation('ledger')
  if (a.status === 'MATCHED') {
    return (
      <Badge className="gap-1 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20">
        <CheckCircle2 className="size-3" /> {t('status.matched')}
      </Badge>
    )
  }
  if (a.status === 'UNMATCHED') {
    return (
      <Badge className="gap-1 bg-amber-50 text-amber-800 ring-1 ring-amber-600/20">
        <SearchX className="size-3" /> {t('status.choose')}
      </Badge>
    )
  }
  if (a.status === 'DOCUMENT') {
    return (
      <Badge className="gap-1 bg-sky-50 text-sky-800 ring-1 ring-sky-600/20">
        <Mail className="size-3" /> {t('status.document')}
      </Badge>
    )
  }
  if (a.status === 'FAILED') {
    return (
      <Badge className="gap-1 bg-red-50 text-red-700 ring-1 ring-red-600/20">
        <AlertCircle className="size-3" /> {t('status.failed')}
      </Badge>
    )
  }
  if (a.status === 'PROCESSING') {
    return (
      <Badge className="gap-1 bg-brand/10 text-brand ring-1 ring-brand/25">
        <Loader2 className="size-3 animate-spin" /> {t('status.reading')}
      </Badge>
    )
  }
  return (
    <Badge className="gap-1 bg-slate-100 text-slate-600 ring-1 ring-slate-500/15">
      <Clock className="size-3" /> {t('status.queued')}
    </Badge>
  )
}
