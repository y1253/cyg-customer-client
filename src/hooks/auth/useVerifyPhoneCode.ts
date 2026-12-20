import { useMutation } from '@tanstack/react-query'
import { verifyPhoneCode, type AuthResult } from '@/api/customerAuth'

/** Sign in with the texted code. */
export function useVerifyPhoneCode({ onSuccess }: { onSuccess?: (result: AuthResult) => void } = {}) {
  return useMutation({
    mutationFn: ({ phone, code }: { phone: string; code: string }) => verifyPhoneCode(phone, code),
    onSuccess,
  })
}
