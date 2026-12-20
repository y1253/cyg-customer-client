import { useMutation, useQueryClient } from '@tanstack/react-query'
import { redeemPromo, SUBSCRIPTION_KEY } from '@/api/billing'
import { useAuth } from '@/context/AuthContext'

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
