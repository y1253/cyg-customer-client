import { useQuery } from '@tanstack/react-query'
import { ASSISTANT_RULES_KEY, fetchAssistantRules } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** What the AI learned about this book (the customer's private rules). */
export function useAssistantRules({ enabled = true }: { enabled?: boolean } = {}) {
  const book = useBook()
  return useQuery({
    queryKey: book.key(ASSISTANT_RULES_KEY),
    queryFn: () => fetchAssistantRules(book.auth),
    enabled: !!book.token && enabled,
  })
}
