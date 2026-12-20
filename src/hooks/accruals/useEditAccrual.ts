import { useMutation } from '@tanstack/react-query'
import { editAccrual, type AccrualInput } from '@/api/bookkeeping/accruals'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

export function useEditAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: Partial<Omit<AccrualInput, 'type'>> }) =>
      editAccrual(book.auth, id, values),
    onSettled: invalidate,
  })
}
