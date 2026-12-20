import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PRODUCTS_KEY } from '@/api/bookkeeping/book'
import { saveProductRule } from '@/api/bookkeeping/products'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/**
 * Save the customer's own category for an item. It moves their existing rows on the server,
 * so the ledger, reports and products all refetch.
 */
export function useSaveProductRule() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: { itemKey: string; category: string }) => saveProductRule(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(PRODUCTS_KEY), data),
    onSettled: invalidate,
  })
}
