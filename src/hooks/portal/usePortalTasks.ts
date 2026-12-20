import { useQuery } from '@tanstack/react-query'
import { getPortalTasks } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalTasks(id: number) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'tasks'],
    queryFn: () => run((t, u) => getPortalTasks(t, u, id)),
    enabled: ready,
    retry,
  })
}
