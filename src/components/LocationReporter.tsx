import { useEffect } from 'react'
import { ASK_LOCATION_KEY } from '@/context/AuthContext'
import { useSendLocation } from '@/hooks/location/useSendLocation'

/**
 * Asks the browser for the location ONCE after a sign-in (the flag `setSession` leaves) and, when the
 * customer allows it, sends it to the server. A refusal or an error is silent; we never ask again
 * until the next sign-in. Renders nothing.
 */
export function LocationReporter() {
  const { mutate } = useSendLocation()

  useEffect(() => {
    if (sessionStorage.getItem(ASK_LOCATION_KEY) !== '1') return
    sessionStorage.removeItem(ASK_LOCATION_KEY)
    if (!('geolocation' in navigator)) return
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        mutate({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Number.isFinite(pos.coords.accuracy) ? pos.coords.accuracy : undefined,
        }),
      () => {},
      { timeout: 15000, maximumAge: 300000 },
    )
  }, [mutate])

  return null
}
