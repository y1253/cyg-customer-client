import { useMutation } from '@tanstack/react-query'
import { deleteSubName } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

export function useDeleteSubName() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (id: number) => deleteSubName(book.auth, id),
    onSettled: invalidate,
  })
}
