import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ACCRUAL_KINDS_KEY } from '@/api/bookkeeping/accruals'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** A kind's name shows on its rows, so a change refreshes the ledger too. */
export function useKindWrite<V, R>(fn: (auth: ReturnType<typeof useBook>['auth'], v: V) => Promise<R>) {
  const book = useBook()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateBookkeeping()
  return useMutation({
    mutationFn: (v: V) => fn(book.auth, v),
    onSettled: () => Promise.all([queryClient.invalidateQueries({ queryKey: ACCRUAL_KINDS_KEY }), invalidate()]),
  })
}
