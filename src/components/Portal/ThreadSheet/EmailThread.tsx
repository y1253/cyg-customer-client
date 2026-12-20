import { usePortalEmailThread } from '@/hooks/portal/usePortalEmailThread'
import { ErrorText } from '@/components/common/ErrorText'
import { EmailMessageCard } from './EmailMessageCard'
import { Loading } from './Loading'

// ─── Email ───────────────────────────────────────────────────────────────────

export function EmailThread({ companyId, threadId }: { companyId: number; threadId: string }) {
  const q = usePortalEmailThread(companyId, threadId)
  if (q.isPending) return <Loading />
  if (q.isError) return <ErrorText>{q.error.message}</ErrorText>
  return (
    <div className="flex flex-col gap-3">
      {q.data.messages.map((m) => (
        <EmailMessageCard key={m.id} companyId={companyId} m={m} />
      ))}
    </div>
  )
}
