import { useQuery } from '@tanstack/react-query'
import { getPortalEmailThread } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalEmailThread(id: number, threadId: string | null) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'email-thread', threadId],
    queryFn: () => run((t, u) => getPortalEmailThread(t, u, id, threadId!)),
    enabled: ready && !!threadId,
    retry,
  })
}
