import { useMutation, useQueryClient } from '@tanstack/react-query'
import { STATEMENTS_KEY } from '@/api/bookkeeping/book'
import { retryStatement } from '@/api/bookkeeping/statements'
import { useBook } from '@/hooks/useBook'

export function useRetryStatement() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => retryStatement(book.auth, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: STATEMENTS_KEY }),
  })
}
