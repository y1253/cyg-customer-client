import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { saveNameRule, type EditScope, type NameRuleRef } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/**
 * Save the customer's own name/category. It rewrites their existing rows on the server, so
 * the ledger, reports and names all refetch.
 */
export function useSaveNameRule() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (
      values: NameRuleRef & {
        name: string | null
        category: string | null
        scope: EditScope
        replace?: boolean
      },
    ) => saveNameRule(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(NAMES_KEY), data),
    onSettled: invalidate,
  })
}
