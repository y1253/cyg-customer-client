import { useMutation } from '@tanstack/react-query'
import { setMemo } from '@/api/bookkeeping/ledger'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step11 part 6: a transaction's own description (QuickBooks' memo); '' = the bank's again. */
export function useSetMemo() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, memo }: { id: number; memo: string }) => setMemo(book.auth, id, memo),
    onSettled: invalidate,
  })
}
