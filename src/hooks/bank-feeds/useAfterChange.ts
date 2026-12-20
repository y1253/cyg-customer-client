import { useQueryClient } from '@tanstack/react-query'
import { BANK_FEEDS_KEY } from '@/api/bankFeeds'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Everything that follows a bank change: the connections and the whole book. */
export function useAfterChange() {
  const queryClient = useQueryClient()
  const invalidateBook = useInvalidateBookkeeping()
  return () => Promise.all([queryClient.invalidateQueries({ queryKey: BANK_FEEDS_KEY }), invalidateBook()])
}
