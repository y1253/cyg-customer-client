import { useQuery } from '@tanstack/react-query'
import { CURRENCY_KEY } from '@/api/bookkeeping/book'
import { fetchCurrency } from '@/api/bookkeeping/tax'
import { useBook } from '@/hooks/useBook'

/** The home currency + the ones with daily rates. */
export function useCurrency() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(CURRENCY_KEY),
    queryFn: () => fetchCurrency(book.auth),
    enabled: !!book.token,
    staleTime: 5 * 60_000,
  })
}
