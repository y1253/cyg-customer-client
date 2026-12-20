import { useInfiniteQuery } from '@tanstack/react-query'
import { getPortalPhoneTimeline } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalPhone(id: number, enabled: boolean) {
  const { ready, run } = usePortalAccess()
  return useInfiniteQuery({
    queryKey: ['portal', id, 'phone'],
    queryFn: ({ pageParam }) =>
      run((t, u) => getPortalPhoneTimeline(t, u, id, pageParam || undefined)),
    initialPageParam: '',
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
    enabled: ready && enabled,
    retry,
  })
}
