import { useMutation, useQueryClient } from '@tanstack/react-query'
import { contactsClient, type ContactInput } from '@/api/contacts'
import { KEY } from './keys'

export function useSaveContact() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: ContactInput }) =>
      id ? contactsClient.patch(id, input) : contactsClient.post(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
