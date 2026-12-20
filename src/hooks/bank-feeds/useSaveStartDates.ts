import { useMutation } from '@tanstack/react-query'
import { saveStartDates, type StartDate } from '@/api/bankFeeds'
import { useBook } from '@/hooks/useBook'
import { useAfterChange } from './useAfterChange'

/** Each account's first day in the books; confirms a new connection. */
export function useSaveStartDates() {
  const book = useBook()
  const after = useAfterChange()
  return useMutation({
    mutationFn: ({ id, accounts }: { id: number; accounts: StartDate[] }) => saveStartDates(book.auth, id, accounts),
    onSuccess: () => void after(),
  })
}
