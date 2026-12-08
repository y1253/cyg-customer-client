import { useQuery } from '@tanstack/react-query'
import { fetchLiveSessions, fetchLiveTranscript } from '@/api/live'
import { useAuth } from '@/context/AuthContext'

export const LIVE_SESSIONS_KEY = ['live-sessions'] as const

/** 2026-12-08: the customer's live assistance sessions (Building together). */
export function useLiveSessions() {
  const { token } = useAuth()
  return useQuery({
    queryKey: LIVE_SESSIONS_KEY,
    queryFn: () => fetchLiveSessions(token!),
    enabled: !!token,
    // A session being saved turns DONE a little later.
    refetchInterval: (q) =>
      q.state.data?.some((s) => s.status === 'ACTIVE' || s.status === 'PROCESSING') ? 5000 : false,
  })
}

export function useLiveTranscript(id: number | null) {
  const { token } = useAuth()
  return useQuery({
    queryKey: [...LIVE_SESSIONS_KEY, id, 'transcript'],
    queryFn: () => fetchLiveTranscript(token!, id!),
    enabled: !!token && id !== null,
  })
}
