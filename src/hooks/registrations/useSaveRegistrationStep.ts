import { useMutation } from '@tanstack/react-query'
import { saveRegistrationStep } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'

/** "Next": saves one step. The wizard only moves on once this succeeds. */
export function useSaveRegistrationStep(id: number) {
  const { token } = useAuth()
  return useMutation({
    mutationFn: (v: { key: string; body: Record<string, unknown> }) =>
      saveRegistrationStep(token!, id, v.key, v.body),
  })
}
