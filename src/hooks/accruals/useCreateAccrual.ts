import { useMutation } from '@tanstack/react-query'
import { createAccrual, type AccrualInput } from '@/api/bookkeeping/accruals'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step8 (2026-12-17): an invoice / estimate / bill / purchase order added by hand. */
export function useCreateAccrual() {
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: AccrualInput) => createAccrual(book.auth, values),
    onSettled: invalidate,
  })
}
