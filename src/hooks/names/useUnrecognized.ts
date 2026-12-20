import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { fetchUnrecognized } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'

/** step11 (2026-11-23): the nameless descriptions, only while the tab shows them. */
export function useUnrecognized(q: string, { enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...NAMES_KEY, 'unrecognized', q] as const),
    queryFn: () => fetchUnrecognized(book.auth, q),
    enabled: !!book.token && enabled,
    placeholderData: keepPreviousData,
  })
}
