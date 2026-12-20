import { useMutation, useQueryClient } from '@tanstack/react-query'
import { setRequestContact, type RequestContactMethod } from '@/api/featureRequests'
import { useAuth } from '@/context/AuthContext'
import { FEATURE_REQUESTS_KEY } from './keys'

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
