import { useInfiniteQuery } from '@tanstack/react-query'
import { getPortalWhatsAppTimeline } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalWhatsApp(id: number, enabled: boolean) {
  const { ready, run } = usePortalAccess()
  return useInfiniteQuery({
    queryKey: ['portal', id, 'whatsapp'],
    queryFn: ({ pageParam }) =>
      run((t, u) => getPortalWhatsAppTimeline(t, u, id, pageParam || undefined)),
    initialPageParam: 0,
    getNextPageParam: (last) => (last.hasMore && last.nextCursor ? last.nextCursor : undefined),
    enabled: ready && enabled,
    retry,
  })
}
