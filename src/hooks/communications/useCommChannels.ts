import { useQuery } from '@tanstack/react-query'
import { COMMUNICATIONS_KEY, fetchChannels } from '@/api/communications'
import { useBook } from '@/hooks/useBook'

/** The Communication tab's channel list (step12), refreshed every 30s while open. */
export function useCommChannels(enabled = true) {
  const book = useBook()
  return useQuery({
    queryKey: book.key(COMMUNICATIONS_KEY),
    queryFn: () => fetchChannels(book.auth),
    enabled: !!book.token && enabled,
    refetchInterval: 30_000,
  })
}
