import { useMutation } from '@tanstack/react-query'
import { startSubscription } from '@/api/billing'
import { useAuth } from '@/context/AuthContext'

/** Opens the plan's first payment; the Subscribe page confirms it in the Payment Element. */
export function useStartSubscription() {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => startSubscription(token!) })
}
