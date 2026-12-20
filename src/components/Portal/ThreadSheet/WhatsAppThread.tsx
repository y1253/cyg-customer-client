import { usePortalWhatsAppThread } from '@/hooks/portal/usePortalWhatsAppThread'
import { ErrorText } from '@/components/common/ErrorText'
import { Bubble } from './Bubble'
import { Loading } from './Loading'
import { WhatsAppContent } from './WhatsAppContent'
import { useScrollToAnchor } from './useScrollToAnchor'

export function WhatsAppThread({ companyId, peer, anchorId }: { companyId: number; peer: string; anchorId: string }) {
  const q = usePortalWhatsAppThread(companyId, peer)
  const anchorRef = useScrollToAnchor(q.isSuccess)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorText>{q.error.message}</ErrorText>
  return (
    <div className="flex flex-col gap-2.5">
      {q.data.messages.map((m) => (
        <Bubble key={m.id} own={m.direction === 'outbound'} anchor={m.id === anchorId} anchorRef={anchorRef} at={m.at}>
          <WhatsAppContent companyId={companyId} m={m} />
        </Bubble>
      ))}
    </div>
  )
}
