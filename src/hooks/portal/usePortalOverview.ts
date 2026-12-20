import { useQuery } from '@tanstack/react-query'
import { getPortalOverview } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalOverview(id: number) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'overview'],
    queryFn: () => run((t, u) => getPortalOverview(t, u, id)),
    enabled: ready,
    retry,
  })
}
