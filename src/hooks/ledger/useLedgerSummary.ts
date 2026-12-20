import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { TRANSACTIONS_KEY } from '@/api/bookkeeping/book'
import { fetchTransactionSummary, type LedgerQuery } from '@/api/bookkeeping/ledger'
import { useBook } from '@/hooks/useBook'

/** step11 (2026-11-23): the totals of the same query — counts, net change, per category. */
export function useLedgerSummary(query: LedgerQuery, { enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...TRANSACTIONS_KEY, 'summary', query] as const),
    queryFn: () => fetchTransactionSummary(book.auth, query),
    enabled: !!book.token && enabled,
    placeholderData: keepPreviousData,
  })
}
