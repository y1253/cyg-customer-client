import { useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAttachments, isBusyAttachment } from '@/api/attachments'
import { ATTACHMENTS_KEY, TRANSACTIONS_KEY } from '@/api/bookkeeping/book'
import { useBook } from '@/hooks/useBook'

/**
 * The customer's attachments. Polls every 4s while any is still being read; when one
 * finishes, the ledger refetches too (a receipt may have split a transaction).
 */
export function useAttachments({ enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  const queryClient = useQueryClient()
  return useQuery({
    queryKey: book.key(ATTACHMENTS_KEY),
    queryFn: async () => {
      const before = queryClient.getQueryData<{ status: string }[]>(book.key(ATTACHMENTS_KEY))
      const list = await fetchAttachments(book.auth)
      const wasBusy = before?.some((a) => a.status === 'PENDING' || a.status === 'PROCESSING')
      if (wasBusy && !list.some(isBusyAttachment)) {
        void queryClient.invalidateQueries({ queryKey: TRANSACTIONS_KEY })
      }
      return list
    },
    enabled: !!book.token && enabled,
    refetchInterval: (q) => (q.state.data?.some(isBusyAttachment) ? 4000 : false),
    refetchIntervalInBackground: true,
  })
}
