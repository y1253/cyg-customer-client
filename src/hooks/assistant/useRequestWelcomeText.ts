import { useMutation } from '@tanstack/react-query'
import { requestWelcomeText } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** Text the customer a welcome from the AI number. */
export function useRequestWelcomeText() {
  const book = useBook()
  return useMutation({ mutationFn: () => requestWelcomeText(book.auth) })
}
