import { ApiError, http } from './client'

export interface Health {
  status: 'ok'
}

export async function fetchHealth(): Promise<Health> {
  try {
    return await http<Health>({ url: '/api/health', anonymous: true })
  } catch (e) {
    if (e instanceof ApiError && e.status !== 0) throw new Error(`API answered ${e.status}`)
    throw e
  }
}
