import { useMutation, useQueryClient } from '@tanstack/react-query'
import { deleteRequestFile } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

/** 2026-12-13: remove one of their files. */
export function useDeleteRequestFile() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (fileId: number) => deleteRequestFile(token!, fileId),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
