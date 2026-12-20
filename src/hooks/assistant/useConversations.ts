import { useQuery } from '@tanstack/react-query'
import { CONVERSATIONS_KEY, fetchConversations } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** This book's conversations, every channel (website, text, WhatsApp), newest first. */
export function useConversations({ enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key(CONVERSATIONS_KEY),
    queryFn: () => fetchConversations(book.auth),
    enabled: !!book.token && enabled,
  })
}
