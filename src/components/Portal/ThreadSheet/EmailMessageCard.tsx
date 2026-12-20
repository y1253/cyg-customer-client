import { Download, Paperclip } from 'lucide-react'
import { emailAttachmentUrl, type PortalEmailAttachment, type PortalEmailMessage } from '@/api/portal'
import { Separator } from '@/components/ui/separator'
import { usePortalUnlock } from '@/context/PortalUnlockContext'
import i18n from '@/i18n'
import { displayName, formatBytes, formatFull } from '@/lib/portal-format'
import { EmailBody } from './EmailBody'

export function EmailMessageCard({ companyId, m }: { companyId: number; m: PortalEmailMessage }) {
  const { unlockToken } = usePortalUnlock()
  const files = m.attachments.filter((a) => !a.isInline)
  const urlFor = (a: PortalEmailAttachment, download = false) =>
    emailAttachmentUrl(unlockToken ?? '', companyId, m.id, a, download)

  return (
    <div className="rounded-xl border bg-background shadow-sm">
      <div className="flex flex-col gap-0.5 px-4 pt-3 pb-2">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate text-sm font-semibold">{displayName(m.from)}</p>
          <p className="shrink-0 text-xs text-muted-foreground">{formatFull(m.date)}</p>
        </div>
        <p className="truncate text-xs text-muted-foreground">{i18n.t('portal:sheet.to', { who: m.to })}</p>
        {m.cc && <p className="truncate text-xs text-muted-foreground">{i18n.t('portal:sheet.cc', { who: m.cc })}</p>}
      </div>
      <Separator />
      <div className="px-4 py-3">
        {m.bodyHtml ? (
          <EmailBody html={m.bodyHtml} attachments={m.attachments} urlFor={urlFor} />
        ) : (
          <p className="text-sm whitespace-pre-wrap">{m.bodyText}</p>
        )}
      </div>
      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t px-4 py-3">
          {files.map((a) => (
            <a
              key={`${a.filename}-${a.size}`}
              href={urlFor(a, true)}
              className="inline-flex items-center gap-1.5 rounded-lg border bg-muted/40 px-2.5 py-1.5 text-xs hover:bg-muted"
            >
              <Paperclip className="h-3.5 w-3.5" />
              <span className="max-w-48 truncate">{a.filename}</span>
              <span className="text-muted-foreground">{formatBytes(a.size)}</span>
              <Download className="h-3.5 w-3.5 text-muted-foreground" />
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
