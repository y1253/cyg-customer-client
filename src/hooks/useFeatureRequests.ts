import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addRequestFiles,
  createFeatureRequest,
  deleteFeatureRequest,
  deleteRequestFile,
  fetchFeatureRequests,
  setRequestContact,
  type FeatureType,
  type RequestContactMethod,
} from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'

export const FEATURE_REQUESTS_KEY = ['feature-requests'] as const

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

/** 2026-12-12: delete their request (or only them from it, when others asked too). */
export function useDeleteFeatureRequest() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteFeatureRequest(token!, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}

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

/** 2026-12-13: remove one of their files. */
export function useDeleteRequestFile() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (fileId: number) => deleteRequestFile(token!, fileId),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}

/** 2026-12-13: how they hear about one request's status (null = their account's choice). */
export function useSetRequestContact() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, method }: { id: number; method: RequestContactMethod | null }) =>
      setRequestContact(token!, id, method),
    onSuccess: () => qc.invalidateQueries({ queryKey: FEATURE_REQUESTS_KEY }),
  })
}
