import { useMutation, useQueryClient } from '@tanstack/react-query'
import { BANK_FEEDS_KEY, refreshBankConnection } from '@/api/bankFeeds'
import { useBook } from '@/hooks/useBook'

export function useRefreshBank() {
  const book = useBook()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => refreshBankConnection(book.auth, id),
    // Answers at once; the list polls while `syncing` and refetches the book when done.
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: BANK_FEEDS_KEY }),
  })
}
