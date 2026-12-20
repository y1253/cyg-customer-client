import { useInfiniteQuery } from '@tanstack/react-query'
import { getPortalChats } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalChats(id: number, enabled: boolean) {
  const { ready, run } = usePortalAccess()
  return useInfiniteQuery({
    queryKey: ['portal', id, 'chats'],
    queryFn: ({ pageParam }) => run((t, u) => getPortalChats(t, u, id, pageParam || undefined)),
    initialPageParam: '',
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
    enabled: ready && enabled,
    retry,
  })
}
