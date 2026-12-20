import { refreshSubscription } from '@/api/billing'
import { useSubscriptionWrite } from './useSubscriptionWrite'

export const useRefreshSubscription = () => useSubscriptionWrite<void>((t) => refreshSubscription(t))
