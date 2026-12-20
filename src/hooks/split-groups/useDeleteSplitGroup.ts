import { useMutation } from '@tanstack/react-query'
import { deleteSplitGroup } from '@/api/bookkeeping/tax'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Removes a split group — its rules become individual. */
export function useDeleteSplitGroup() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (id: number) => deleteSplitGroup(book.auth, id),
    onSettled: invalidate,
  })
}
