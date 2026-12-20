import { smsMediaUrl } from '@/api/portal'
import i18n from '@/i18n'
import { usePortalSmsThread } from '@/hooks/portal/usePortalSmsThread'
import { ErrorText } from '@/components/common/ErrorText'
import { Bubble } from './Bubble'
import { FileLink } from './FileLink'
import { Loading } from './Loading'
import { useScrollToAnchor } from './useScrollToAnchor'

export function SmsThread({ companyId, peer, anchorId }: { companyId: number; peer: string; anchorId: string }) {
  const q = usePortalSmsThread(companyId, peer)
  const anchorRef = useScrollToAnchor(q.isSuccess)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorText>{q.error.message}</ErrorText>
  return (
    <div className="flex flex-col gap-2.5">
      {q.data.messages.map((m) => (
        <Bubble key={m.id} own={m.direction === 'outbound'} anchor={m.id === anchorId} anchorRef={anchorRef} at={m.at}>
          {m.body && <p className="whitespace-pre-wrap">{m.body}</p>}
          {m.media.map((media) => {
            const href = smsMediaUrl(media, m.sid)
            if (media.contentType.startsWith('image/'))
              return <img key={media.sid} src={href} alt="" loading="lazy" className="mt-1.5 max-h-64 rounded-lg" />
            if (media.contentType.startsWith('audio/'))
              return <audio key={media.sid} src={href} controls className="mt-1.5 w-56" />
            if (media.contentType.startsWith('video/'))
              return <video key={media.sid} src={href} controls className="mt-1.5 max-h-64 rounded-lg" />
            return <FileLink key={media.sid} href={href} name={i18n.t('portal:sheet.attachment')} />
          })}
        </Bubble>
      ))}
    </div>
  )
}
