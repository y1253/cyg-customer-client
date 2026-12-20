import { useQuery } from '@tanstack/react-query'
import { ASSISTANT_CONFIG_KEY, fetchAssistantConfig } from '@/api/assistant'
import { useAuth } from '@/context/AuthContext'

/** Whether the AI assistant is on for this firm. Off (or unknown) = every AI control hides. */
// `enabled` false while the account is locked (2026-11-25): the route answers 402 then.
export function useAssistantConfig(enabled = true) {
  const { token } = useAuth()
  return useQuery({
    queryKey: ASSISTANT_CONFIG_KEY,
    queryFn: () => fetchAssistantConfig(token!),
    enabled: !!token && enabled,
    staleTime: 5 * 60_000,
    retry: false,
  })
}
