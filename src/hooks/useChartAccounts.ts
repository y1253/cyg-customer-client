import { useQuery } from '@tanstack/react-query'
import { fetchAccounts } from '@/api/bookkeeping/accounts'
import { ACCOUNTS_KEY } from '@/api/bookkeeping/book'
import { useBook } from './useBook'

/** The fixed chart of accounts plus the customer's own categories. */
export function useChartAccounts() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(ACCOUNTS_KEY),
    queryFn: () => fetchAccounts(book.auth),
    enabled: !!book.token,
    staleTime: 5 * 60_000,
  })
}
