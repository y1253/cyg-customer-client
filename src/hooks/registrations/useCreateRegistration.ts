import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createRegistration } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'
import { REGISTRATIONS_KEY } from './keys'

export function useCreateRegistration() {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => createRegistration(token!),
    onSettled: () => queryClient.invalidateQueries({ queryKey: REGISTRATIONS_KEY }),
  })
}
