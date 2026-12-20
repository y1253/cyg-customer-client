import { useQuery } from '@tanstack/react-query'
import { ATTACHMENT_CHAT_KEY, fetchAttachmentChat } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** The "Ask AI" thread about one attachment. */
export function useAttachmentChat(attachmentId: number, { enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...ATTACHMENT_CHAT_KEY, attachmentId]),
    queryFn: () => fetchAttachmentChat(book.auth, attachmentId),
    enabled: !!book.token && enabled,
  })
}
