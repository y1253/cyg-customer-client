import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NAMES_KEY } from '@/api/bookkeeping/book'
import { resetNameRule, type NameRuleRef } from '@/api/bookkeeping/names'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Back to the default: removes the customer's own change. */
export function useResetNameRule() {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: NameRuleRef) => resetNameRule(book.auth, values),
    onSuccess: (data) => queryClient.setQueryData(book.key(NAMES_KEY), data),
    onSettled: invalidate,
  })
}
