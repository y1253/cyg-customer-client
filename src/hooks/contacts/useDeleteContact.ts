import { useMutation, useQueryClient } from '@tanstack/react-query'
import { contactsClient } from '@/api/contacts'
import { KEY } from './keys'

export function useDeleteContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => contactsClient.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
