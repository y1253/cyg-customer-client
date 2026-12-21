import { Navigate, Outlet } from 'react-router-dom'
import { LocationReporter } from '@/components/LocationReporter'
import { useAuth } from '@/context/AuthContext'

/** Pages that need a signed-in customer; everyone else goes to /login. */
export function CustomerRoute() {
  const { token } = useAuth()
  if (!token) return <Navigate to="/login" replace />
  return (
    <>
      <LocationReporter />
      <Outlet />
    </>
  )
}
