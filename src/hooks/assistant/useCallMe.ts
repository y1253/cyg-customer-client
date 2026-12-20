import { useQuery } from '@tanstack/react-query'
import { CALL_ME_KEY, fetchCallMe } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** Whether the AI can phone the customer (the AI phone is on), for "Call me" and the voice choice. */
export function useCallMe() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(CALL_ME_KEY),
    queryFn: () => fetchCallMe(book.auth),
    enabled: !!book.token,
    staleTime: 5 * 60_000,
  })
}
