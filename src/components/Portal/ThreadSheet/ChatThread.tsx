import { chatAttachmentUrl } from '@/api/portal'
import { usePortalUnlock } from '@/context/PortalUnlockContext'
import { usePortalChatThread } from '@/hooks/portal/usePortalChatThread'
import { ErrorText } from '@/components/common/ErrorText'
import { Bubble } from './Bubble'
import { FileLink } from './FileLink'
import { Loading } from './Loading'
import { useScrollToAnchor } from './useScrollToAnchor'

export function ChatThread({ companyId, spaceId, anchorId }: { companyId: number; spaceId: string; anchorId: string }) {
  const { unlockToken } = usePortalUnlock()
  const q = usePortalChatThread(companyId, spaceId)
  const anchorRef = useScrollToAnchor(q.isSuccess)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorText>{q.error.message}</ErrorText>
  const msgs = [...q.data.messages].sort((a, b) => a.createTime.localeCompare(b.createTime))
  return (
    <div className="flex flex-col gap-2.5">
      {msgs.map((m) => (
        <Bubble
          key={m.id}
          own={m.isOwn}
          anchor={m.id === anchorId}
          anchorRef={anchorRef}
          who={m.isOwn ? undefined : m.sender}
          at={m.createTime}
        >
          {m.text && <p className="whitespace-pre-wrap">{m.text}</p>}
          {m.attachments.map((a) => {
            const href = a.resourceName ? chatAttachmentUrl(unlockToken ?? '', companyId, a) : a.downloadUri
            if (!href) return null
            return a.contentType.startsWith('image/') && a.resourceName ? (
              <img key={href} src={href} alt={a.name} loading="lazy" className="mt-1.5 max-h-64 rounded-lg" />
            ) : (
              <FileLink key={href} href={href} name={a.name} />
            )
          })}
        </Bubble>
      ))}
    </div>
  )
}
