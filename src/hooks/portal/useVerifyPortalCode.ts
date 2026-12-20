import { useMutation } from '@tanstack/react-query'
import { verifyPortalCode } from '@/api/portal'
import { useAuth } from '@/context/AuthContext'
import { usePortalUnlock } from '@/context/PortalUnlockContext'

export function useVerifyPortalCode() {
  const { token } = useAuth()
  const { unlock } = usePortalUnlock()
  return useMutation({
    mutationFn: (code: string) => verifyPortalCode(token!, code),
    onSuccess: ({ unlockToken }) => unlock(unlockToken),
  })
}
