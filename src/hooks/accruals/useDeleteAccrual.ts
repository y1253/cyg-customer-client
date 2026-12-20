import { useMutation } from '@tanstack/react-query'
import { deleteAccrual } from '@/api/bookkeeping/accruals'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

export function useDeleteAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (id: number) => deleteAccrual(book.auth, id),
    onSettled: invalidate,
  })
}
