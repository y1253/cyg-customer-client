import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PRODUCTS_KEY } from '@/api/bookkeeping/book'
import { resetProductRule } from '@/api/bookkeeping/products'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Back to the default: removes the customer's own category for an item. */
export function useResetProductRule() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: { itemKey: string }) => resetProductRule(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(PRODUCTS_KEY), data),
    onSettled: invalidate,
  })
}
