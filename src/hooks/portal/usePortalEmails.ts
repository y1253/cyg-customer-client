import { useInfiniteQuery } from '@tanstack/react-query'
import { getPortalEmails } from '@/api/portal'
import { retry } from './keys'
import { usePortalAccess } from './usePortalAccess'

export function usePortalEmails(id: number, folder: 'INBOX' | 'SENT', enabled: boolean) {
  const { ready, run } = usePortalAccess()
  return useInfiniteQuery({
    queryKey: ['portal', id, 'emails', folder],
    queryFn: ({ pageParam }) =>
      run((t, u) => getPortalEmails(t, u, id, folder, pageParam || undefined)),
    initialPageParam: '',
    getNextPageParam: (last) => last.nextPageToken ?? undefined,
    enabled: ready && enabled,
    retry,
  })
}
