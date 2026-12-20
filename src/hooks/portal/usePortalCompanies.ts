import { useQuery } from '@tanstack/react-query'
import { listPortalCompanies } from '@/api/portal'
import { useAuth } from '@/context/AuthContext'

export function usePortalCompanies() {
  const { token } = useAuth()
  return useQuery({
    queryKey: ['portal', 'companies'],
    queryFn: () => listPortalCompanies(token!),
    enabled: !!token,
  })
}
