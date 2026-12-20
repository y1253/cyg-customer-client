import { useQuery } from '@tanstack/react-query'
import { getPortalSmsThread } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalSmsThread(id: number, peer: string | null) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'sms-thread', peer],
    queryFn: () => run((t, u) => getPortalSmsThread(t, u, id, peer!)),
    enabled: ready && !!peer,
    retry,
  })
}
