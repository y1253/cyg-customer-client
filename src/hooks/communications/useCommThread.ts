import { useInfiniteQuery } from '@tanstack/react-query'
import { COMMUNICATIONS_KEY, fetchChannelPage, type CommChannel } from '@/api/communications'
import { useBook } from '@/hooks/useBook'

/** One channel's chat, newest page first; older pages load as the customer scrolls up. */
export function useCommThread(channel: CommChannel | null) {
  const book = useBook()
  return useInfiniteQuery({
    queryKey: book.key([...COMMUNICATIONS_KEY, channel] as const),
    queryFn: ({ pageParam }) => fetchChannelPage(book.auth, channel!, pageParam || undefined),
    initialPageParam: '',
    getNextPageParam: (last) => last.nextBefore ?? undefined,
    enabled: !!book.token && !!channel,
    refetchInterval: 30_000,
  })
}
