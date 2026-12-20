import { useMutation } from '@tanstack/react-query'
import { requestPhoneCode } from '@/api/customerAuth'

/** Text a sign-in code to a phone number. */
export function useRequestPhoneCode({
  onSuccess,
  onSettled,
}: { onSuccess?: (out: { phone: string }) => void; onSettled?: () => void } = {}) {
  return useMutation({
    mutationFn: ({ phone, turnstileToken }: { phone: string; turnstileToken?: string }) =>
      requestPhoneCode(phone, turnstileToken),
    onSuccess,
    onSettled,
  })
}
