import { useMutation } from '@tanstack/react-query'
import { sendPortalCode } from '@/api/portal'
import { useAuth } from '@/context/AuthContext'

export function useSendPortalCode() {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => sendPortalCode(token!) })
}
