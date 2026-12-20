import { useQuery } from '@tanstack/react-query'
import { ATTACHMENT_MESSAGES_KEY, fetchAttachmentMessages } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** step11b: every AI message linked to one file, any channel — shown on that file's row. */
export function useAttachmentMessages(attachmentId: number, { enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...ATTACHMENT_MESSAGES_KEY, attachmentId]),
    queryFn: () => fetchAttachmentMessages(book.auth, attachmentId),
    enabled: !!book.token && enabled,
  })
}
