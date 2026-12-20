import { useQuery } from '@tanstack/react-query'
import { contactsClient } from '@/api/contacts'
import { useAuth } from '@/context/AuthContext'
import { KEY } from './keys'

/** step12c: the people the AI calls / texts for the customer (the Contacts tab). */
export function useContacts() {
  const { token } = useAuth()
  return useQuery({
    queryKey: KEY,
    queryFn: () => contactsClient.getAll(),
    enabled: !!token,
  })
}
