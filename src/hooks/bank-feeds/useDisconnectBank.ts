import { useMutation } from '@tanstack/react-query'
import { removeBankConnection } from '@/api/bankFeeds'
import { useBook } from '@/hooks/useBook'
import { useAfterChange } from './useAfterChange'

export function useDisconnectBank() {
  const book = useBook()
  const after = useAfterChange()
  return useMutation({
    mutationFn: (id: number) => removeBankConnection(book.auth, id),
    onSuccess: () => void after(),
  })
}
