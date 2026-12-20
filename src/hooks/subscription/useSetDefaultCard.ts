import { setDefaultCard } from '@/api/billing'
import { useSubscriptionWrite } from './useSubscriptionWrite'

export const useSetDefaultCard = () => useSubscriptionWrite<string>(setDefaultCard)
