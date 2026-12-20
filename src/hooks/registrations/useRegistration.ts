import { useQuery } from '@tanstack/react-query'
import { getRegistration } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'

export const registrationKey = (id: number) => ['registrations', id] as const

/** One application, with its saved answers (to resume) and the mailbox state. */
export function useRegistration(id: number) {
  const { token } = useAuth()
  return useQuery({
    queryKey: registrationKey(id),
    queryFn: () => getRegistration(token!, id),
    enabled: !!token && Number.isInteger(id),
    // The saved answers seed the form once; a refetch must not overwrite typing.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  })
}
