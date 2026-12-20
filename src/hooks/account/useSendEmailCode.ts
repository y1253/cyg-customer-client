import { useMutation } from '@tanstack/react-query'
import { sendEmailCode, type SignupStarted } from '@/api/customerAuth'
import { useAuth } from '@/context/AuthContext'

/** Email a code to an address the customer wants to add to their account. */
export function useSendEmailCode({ onSuccess }: { onSuccess?: (out: SignupStarted) => void } = {}) {
  const { token } = useAuth()
  return useMutation({
    mutationFn: (address: string) => sendEmailCode(token!, address),
    onSuccess,
  })
}
