import { useQuery } from '@tanstack/react-query'
import { fetchAttachmentEmail } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** The email a file came in (fetched only while shown). */
export function useAttachmentEmail(id: number | null) {
  const book = useBook()
  return useQuery({
    queryKey: book.key(['bookkeeping', 'attachment-email', id]),
    queryFn: () => fetchAttachmentEmail(book.auth, id!),
    enabled: !!book.token && id != null,
    staleTime: 5 * 60_000,
  })
}
