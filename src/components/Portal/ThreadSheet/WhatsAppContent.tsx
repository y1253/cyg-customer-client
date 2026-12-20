import { type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { whatsappMediaUrl, type PortalWhatsApp } from '@/api/portal'
import { usePortalUnlock } from '@/context/PortalUnlockContext'
import i18n from '@/i18n'
import { formatDuration } from '@/lib/portal-format'
import { FileLink } from './FileLink'

export function WhatsAppContent({ companyId, m }: { companyId: number; m: PortalWhatsApp }) {
  const { unlockToken } = usePortalUnlock()
  const ready = m.hasMedia && m.mediaStatus !== 'pending' && m.mediaStatus !== 'failed'
  const url = (opts: { playback?: boolean; download?: boolean } = {}) =>
    whatsappMediaUrl(unlockToken ?? '', companyId, m.messageId, opts)

  let media: ReactNode = null
  if (m.hasMedia && !ready) {
    media = (
      <p className="flex items-center gap-1.5 text-xs opacity-80">
        {m.mediaStatus === 'failed' ? i18n.t('portal:sheet.fileUnavailable') : <><Loader2 className="h-3 w-3 animate-spin" /> {i18n.t('portal:sheet.loadingFile')}</>}
      </p>
    )
  } else if (ready) {
    if (m.type === 'image' || m.type === 'sticker') {
      media = <img src={url()} alt="" loading="lazy" className="max-h-72 rounded-lg" />
    } else if (m.type === 'video') {
      media = <video src={url()} controls className="max-h-72 rounded-lg" />
    } else if (m.type === 'audio') {
      media = (
        <div className="flex flex-col gap-1">
          <audio src={url({ playback: true })} controls className="w-60" />
          {m.durationSec != null && <span className="text-xs opacity-75">{formatDuration(m.durationSec)}</span>}
        </div>
      )
    } else {
      media = <FileLink href={url({ download: true })} name={m.filename || i18n.t('common:kind.DOCUMENT')} />
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      {media}
      {m.body && <p className="whitespace-pre-wrap">{m.body}</p>}
      {m.transcript && <p className="text-xs italic opacity-80">“{m.transcript}”</p>}
    </div>
  )
}
