import { useMutation, useQueryClient } from '@tanstack/react-query'
import { CURRENCY_KEY } from '@/api/bookkeeping/book'
import { updateCurrency } from '@/api/bookkeeping/tax'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Change the home currency: every amount is converted on read, so everything refetches. */
export function useUpdateCurrency() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (home: string) => updateCurrency(book.auth, home),
    onSuccess: (data) => queryClient.setQueryData(book.key(CURRENCY_KEY), data),
    onSettled: invalidate,
  })
}
