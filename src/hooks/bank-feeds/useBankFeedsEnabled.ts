import { useQuery } from '@tanstack/react-query'
import { BANK_FEEDS_CONFIG_KEY, fetchBankFeedsConfig } from '@/api/bankFeeds'
import { useBook } from '@/hooks/useBook'

/** Whether the server offers bank connections at all. */
export function useBankFeedsEnabled(): boolean {
  const book = useBook()
  const q = useQuery({
    queryKey: BANK_FEEDS_CONFIG_KEY,
    queryFn: () => fetchBankFeedsConfig(book.auth),
    enabled: !!book.token,
    staleTime: 5 * 60_000,
  })
  return q.data?.enabled ?? false
}
