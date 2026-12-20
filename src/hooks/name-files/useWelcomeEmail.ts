import { useMutation } from '@tanstack/react-query'
import { sendWelcomeEmail } from '@/api/attachments'
import { useBook } from '@/hooks/useBook'

/** "Send a welcome email" from our inbox to an address the customer types. */
export function useWelcomeEmail() {
  const book = useBook()
  return useMutation({ mutationFn: (to: string) => sendWelcomeEmail(book.auth, to) })
}
