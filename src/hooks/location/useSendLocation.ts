import { useMutation } from '@tanstack/react-query'
import { sendLocation, type LocationValues } from '@/api/customerLocation'
import { useAuth } from '@/context/AuthContext'

/** Send the browser's location to the server (stored as history; nothing shown back). */
export function useSendLocation() {
  const { token } = useAuth()
  return useMutation({
    mutationFn: (values: LocationValues) => sendLocation(token!, values),
  })
}
