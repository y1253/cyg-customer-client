import { useQuery } from '@tanstack/react-query'
import { AI_SCHEDULES_KEY, fetchAiSchedules } from '@/api/schedules'
import { useBook } from '@/hooks/useBook'

/** step12: the schedules the customer asked the AI assistant for (this book's). */
export function useAiSchedules() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(AI_SCHEDULES_KEY),
    queryFn: () => fetchAiSchedules(book.auth),
    enabled: !!book.token,
  })
}
