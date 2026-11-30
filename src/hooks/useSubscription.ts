import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelSubscription,
  fetchSubscription,
  redeemPromo,
  refreshSubscription,
  resumeSubscription,
  setDefaultCard,
  startCardUpdate,
  startSubscription,
  SUBSCRIPTION_KEY,
  type Subscription,
} from '@/api/billing'
import { useAuth } from '@/context/AuthContext'

/**
 * 2026-11-25: the customer's plan and access (paid / past due / free / trial / locked), this
 * month's transactions, the trial's allowances and the payment history. Refetched when the
 * tab comes back — the dashboard shell reads it to lock or unlock every page.
 */
export function useSubscription() {
  const { token } = useAuth()
  return useQuery({
    queryKey: SUBSCRIPTION_KEY,
    queryFn: () => fetchSubscription(token!),
    enabled: !!token,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
  })
}

/** Opens the plan's first payment; the Subscribe page confirms it in the Payment Element. */
export function useStartSubscription() {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => startSubscription(token!) })
}

/** A SetupIntent for the Change card dialog. */
export function useStartCardUpdate() {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => startCardUpdate(token!) })
}

/** Every call that answers the fresh subscription puts it straight into the cache. */
function useSubscriptionWrite<A>(fn: (token: string, arg: A) => Promise<Subscription>) {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (arg: A) => fn(token!, arg),
    onSuccess: (sub) => qc.setQueryData(SUBSCRIPTION_KEY, sub),
  })
}

export const useRefreshSubscription = () => useSubscriptionWrite<void>((t) => refreshSubscription(t))
export const useCancelSubscription = () => useSubscriptionWrite<void>((t) => cancelSubscription(t))
export const useResumeSubscription = () => useSubscriptionWrite<void>((t) => resumeSubscription(t))
export const useSetDefaultCard = () => useSubscriptionWrite<string>(setDefaultCard)

/** Redeems a free-subscription code; an unlocked account refetches everything. */
export function useRedeemPromo() {
  const { token } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (promoCode: string) => redeemPromo(token!, promoCode),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: SUBSCRIPTION_KEY })
      void qc.invalidateQueries()
    },
  })
}
