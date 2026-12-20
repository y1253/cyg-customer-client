import { useMutation, useQueryClient } from '@tanstack/react-query'
import { discardRegistration } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'
import { REGISTRATIONS_KEY } from './keys'

export function useDiscardRegistration() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => discardRegistration(token!, id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: REGISTRATIONS_KEY }),
  })
}
