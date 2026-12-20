import { useQuery } from '@tanstack/react-query'
import { getPortalLinks } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalLinks(id: number) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'links'],
    queryFn: () => run((t, u) => getPortalLinks(t, u, id)),
    enabled: ready,
    retry,
  })
}
