import { useMutation } from '@tanstack/react-query'
import { editSplit, type SplitEdit } from '@/api/bookkeeping/splits'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step2 (2026-11-15): one split edited in place. */
export function useEditSplit() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: SplitEdit }) => editSplit(book.auth, id, values),
    onSettled: invalidate,
  })
}
