import { useQuery } from '@tanstack/react-query'
import { TRANSACTIONS_KEY } from '@/api/bookkeeping/book'
import { fetchTransactionPage } from '@/api/bookkeeping/ledger'
import { useBook } from '@/hooks/useBook'

/**
 * step8 (2026-12-22, request #43): every part of ONE split family (the transaction and all its
 * splits, whatever account each is in) — opened from a "Part 2 of 3" badge in an account's
 * ledger. Fetched only while open; under `TRANSACTIONS_KEY`, so an edit refetches it.
 */
export function useSplitFamily(topId: number, { enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...TRANSACTIONS_KEY, 'family', topId] as const),
    queryFn: async () => (await fetchTransactionPage(book.auth, { focusId: topId }, 0, 1)).rows,
    enabled: !!book.token && enabled,
  })
}
