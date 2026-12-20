import { useQuery } from '@tanstack/react-query'
import { fetchFeatureRequests } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

/**
 * step12e: what the customer asked for (Building together, the bug button's badge). Polls
 * while the AI is writing a request up or one of their videos is being made, so it appears
 * without a reload.
 */
export function useFeatureRequests() {
  const { token } = useAuth()
  return useQuery({
    queryKey: FEATURE_REQUESTS_KEY,
    queryFn: () => fetchFeatureRequests(token!),
    enabled: !!token,
    refetchInterval: (q) =>
      q.state.data?.some((r) => r.writing || r.videos.some((v) => v.status === 'PROCESSING')) ? 5000 : false,
  })
}
