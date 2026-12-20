import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

/** Login and signup: a signed-in customer goes straight to their dashboard. */
export function GuestRoute() {
  const { token } = useAuth()
  return token ? <Navigate to="/dashboard" replace /> : <Outlet />
}
