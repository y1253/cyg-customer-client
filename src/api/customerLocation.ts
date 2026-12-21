import { http } from './client'

/** What the browser's geolocation reported (accuracy in meters). */
export type LocationValues = {
  latitude: number
  longitude: number
  accuracy?: number
}

/** Sent once after sign-in, when the customer allowed the browser to share it. */
export async function sendLocation(token: string, values: LocationValues): Promise<void> {
  await http<void>({ method: 'POST', data: values, url: '/api/customer-location', token })
}
