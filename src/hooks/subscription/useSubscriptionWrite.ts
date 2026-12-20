import { useMutation, useQueryClient } from '@tanstack/react-query'
import { SUBSCRIPTION_KEY, type Subscription } from '@/api/billing'
import { useAuth } from '@/context/AuthContext'

/** Every call that answers the fresh subscription puts it straight into the cache. */
export function useSubscriptionWrite<A>(fn: (token: string, arg: A) => Promise<Subscription>) {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (arg: A) => fn(token!, arg),
    onSuccess: (sub) => qc.setQueryData(SUBSCRIPTION_KEY, sub),
  })
}
