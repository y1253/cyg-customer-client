import { useMutation } from '@tanstack/react-query'
import { duplicateSplit } from '@/api/bookkeeping/splits'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step2 (2026-11-15): Split = one more split at $0.00, a copy of the row clicked; step8: `count` of them. */
export function useDuplicateSplit() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, count = 1 }: { id: number; count?: number }) => duplicateSplit(book.auth, id, count),
    onSettled: invalidate,
  })
}
