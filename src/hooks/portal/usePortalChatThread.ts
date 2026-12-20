import { useQuery } from '@tanstack/react-query'
import { getPortalChatThread } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalChatThread(id: number, spaceId: string | null) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'chat-thread', spaceId],
    queryFn: () => run((t, u) => getPortalChatThread(t, u, id, spaceId!)),
    enabled: ready && !!spaceId,
    retry,
  })
}
