import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteFeatureRequest } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

/** 2026-12-12: delete their request (or only them from it, when others asked too). */
export function useDeleteFeatureRequest() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteFeatureRequest(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
