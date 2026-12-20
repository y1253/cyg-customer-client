import { useQuery } from '@tanstack/react-query'
import { CONVERSATION_KEY, fetchConversationMessages } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

export function useConversationMessages(id: number | null) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...CONVERSATION_KEY, id]),
    queryFn: () => fetchConversationMessages(book.auth, id!),
    enabled: !!book.token && id !== null,
  })
}
