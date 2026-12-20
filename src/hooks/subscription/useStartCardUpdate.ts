import { useMutation } from '@tanstack/react-query'
import { startCardUpdate } from '@/api/billing'
import { useAuth } from '@/context/AuthContext'

/** A SetupIntent for the Change card dialog. */
export function useStartCardUpdate() {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => startCardUpdate(token!) })
}
