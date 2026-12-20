import { useQuery } from '@tanstack/react-query'
import { listRegistrations } from '@/api/registrations'
import { useAuth } from '@/context/AuthContext'
import { REGISTRATIONS_KEY } from './keys'

/** The customer's businesses: applications in progress and submitted ones. */
export function useRegistrations() {
  const { token } = useAuth()
  return useQuery({
    queryKey: REGISTRATIONS_KEY,
    queryFn: () => listRegistrations(token!),
    enabled: !!token,
  })
}
