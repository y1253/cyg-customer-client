import { useQuery } from '@tanstack/react-query'
import { getPortalWhatsAppThread } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalWhatsAppThread(id: number, peer: string | null) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'whatsapp-thread', peer],
    queryFn: () => run((t, u) => getPortalWhatsAppThread(t, u, id, peer!)),
    enabled: ready && !!peer,
    retry,
  })
}
