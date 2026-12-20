import { useMutation, useQueryClient } from '@tanstack/react-query'
import { mergeAccounts } from '@/api/bookkeeping/accounts'
import { ACCOUNTS_KEY } from '@/api/bookkeeping/book'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step8: merge one account into another (rows, rules, folders) — everything refetches. */
export function useMergeAccounts() {
  const queryClient = useQueryClient()
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: { from: string; into: string; name?: string }) => mergeAccounts(book.auth, values),
    onSettled: () => Promise.all([invalidate(), queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY })]),
  })
}
