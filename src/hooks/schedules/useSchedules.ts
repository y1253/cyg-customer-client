import { useQuery } from '@tanstack/react-query'
import { SCHEDULES_KEY, fetchSchedules } from '@/api/schedules'
import { useBook } from '@/hooks/useBook'

/** step11b: this book's scheduled messages (the Schedules tab). */
export function useSchedules() {
  const book = useBook()
  return useQuery({
    queryKey: book.key(SCHEDULES_KEY),
    queryFn: () => fetchSchedules(book.auth),
    enabled: !!book.token,
  })
}
