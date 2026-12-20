import { useMutation } from '@tanstack/react-query'
import { deleteSplit } from '@/api/bookkeeping/splits'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step2 (2026-11-15): remove one split. */
export function useDeleteSplit() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (id: number) => deleteSplit(book.auth, id),
    onSettled: invalidate,
  })
}
