import { useMutation, useQueryClient } from '@tanstack/react-query'
import { renameAccount } from '@/api/bookkeeping/accounts'
import { ACCOUNTS_KEY } from '@/api/bookkeeping/book'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** step2: rename an account (reports, Bank feeds folder) — every place naming it refetches. */
export function useRenameAccount() {
  const queryClient = useQueryClient()
  const book = useBook()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (values: { from: string; to: string }) => renameAccount(book.auth, values),
    onSuccess: () => Promise.all([invalidate(), queryClient.invalidateQueries({ queryKey: ACCOUNTS_KEY })]),
  })
}
