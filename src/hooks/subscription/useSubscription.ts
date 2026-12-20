import { useQuery } from '@tanstack/react-query'
import { fetchSubscription, SUBSCRIPTION_KEY } from '@/api/billing'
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
