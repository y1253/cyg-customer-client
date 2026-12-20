import { useMutation } from '@tanstack/react-query'
import { disconnectMailbox } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'

export function useDisconnectMailbox(id: number) {
  const { token } = useAuth()
  return useMutation({ mutationFn: () => disconnectMailbox(token!, id) })
}
