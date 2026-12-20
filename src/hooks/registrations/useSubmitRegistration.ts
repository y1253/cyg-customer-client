import { useMutation, useQueryClient } from '@tanstack/react-query'
import { submitRegistration, type SubmitBody } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'
import { REGISTRATIONS_KEY } from '@/hooks/registrations/keys'

export function useSubmitRegistration(id: number) {
  const { token } = useAuth()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: SubmitBody) => submitRegistration(token!, id, body),
    onSettled: () => queryClient.invalidateQueries({ queryKey: REGISTRATIONS_KEY }),
  })
}
