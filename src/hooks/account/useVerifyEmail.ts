import { useMutation, useQueryClient } from '@tanstack/react-query'
import { verifyEmail } from '@/api/customerAuth'
import { useAuth } from '@/context/AuthContext'

/** Confirm the emailed code: the address is saved on the account. */
export function useVerifyEmail() {
  const { token, setCustomer } = useAuth()
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) => verifyEmail(token!, email, code),
    onSuccess: (customer) => {
      setCustomer(customer)
      void qc.invalidateQueries({ queryKey: ['customer-me'] })
    },
  })
}
