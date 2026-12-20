import { useQuery } from '@tanstack/react-query'
import { getPortalCallRecordings } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalCallRecordings(id: number, sid: string | null) {
  const { ready, run } = usePortalAccess()
  return useQuery({
    queryKey: ['portal', id, 'recordings', sid],
    queryFn: () => run((t, u) => getPortalCallRecordings(t, u, id, sid!)),
    enabled: ready && !!sid,
    retry,
  })
}
