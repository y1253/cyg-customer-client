import { useQuery } from '@tanstack/react-query'
import { fetchSubNames } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { SUB_NAMES_KEY } from './keys'

/** step2 (2026-11-15): the book's sub-names, for the Names tab. */
export function useSubNames() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(SUB_NAMES_KEY),
    queryFn: () => fetchSubNames(book.auth),
  })
}
