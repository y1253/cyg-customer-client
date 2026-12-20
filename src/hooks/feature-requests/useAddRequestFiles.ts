import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addRequestFiles } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

/** 2026-12-13: more files on one of their requests. */
export function useAddRequestFiles() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ requestId, files }: { requestId: number; files: File[] }) =>
      addRequestFiles(token!, requestId, files),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
