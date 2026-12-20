import { cancelSubscription } from '@/api/billing'
import { useSubscriptionWrite } from './useSubscriptionWrite'

export const useCancelSubscription = () => useSubscriptionWrite<void>((t) => cancelSubscription(t))
