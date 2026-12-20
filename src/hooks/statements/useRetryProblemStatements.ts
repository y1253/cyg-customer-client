import { useMutation, useQueryClient } from '@tanstack/react-query'
import { STATEMENTS_KEY } from '@/api/bookkeeping/book'
import { retryProblemStatements } from '@/api/bookkeeping/statements'
import { useBook } from '@/hooks/useBook'

/** "Re-read all" under the Problems filter. */
export function useRetryProblemStatements() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => retryProblemStatements(book.auth),
    onSettled: () => queryClient.invalidateQueries({ queryKey: STATEMENTS_KEY }),
  })
}
