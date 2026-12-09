import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFeatureRequest, fetchFeatureRequests, type FeatureType } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'

export const FEATURE_REQUESTS_KEY = ['feature-requests'] as const

/**
 * step12e: what the customer asked for (Building together, the bug button's badge). Polls
 * while a video is being made, so "Video processing…" turns into "Watch recording".
 */
export function useFeatureRequests() {
  const { token } = useAuth()
  return useQuery({
    queryKey: FEATURE_REQUESTS_KEY,
    queryFn: () => fetchFeatureRequests(token!),
    enabled: !!token,
    refetchInterval: (q) =>
      q.state.data?.some((r) => r.video && (r.video.status === 'ACTIVE' || r.video.status === 'PROCESSING'))
        ? 5000
        : false,
  })
}

/** A request typed on Building together or the bug button. */
export function useCreateFeatureRequest() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { summary: string; request?: string; type?: FeatureType }) =>
      createFeatureRequest(token!, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
