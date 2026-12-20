import { resumeSubscription } from '@/api/billing'
import { useSubscriptionWrite } from './useSubscriptionWrite'

export const useResumeSubscription = () => useSubscriptionWrite<void>((t) => resumeSubscription(t))
