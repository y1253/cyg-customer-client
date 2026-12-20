import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createFeatureRequest, type FeatureType } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

/** A request typed on Building together or the bug button. */
export function useCreateFeatureRequest() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: { summary: string; request?: string; type?: FeatureType; files?: File[] }) =>
      createFeatureRequest(token!, input, input.files),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
