import { PortalLockedError } from '@/api/portal'
import { useAuth } from '@/context/AuthContext'
import { usePortalUnlock } from '@/context/PortalUnlockContext'

/** Shared plumbing: both tokens, locked → gate, never retry a lock. */
export function usePortalAccess() {
  const { token } = useAuth()
  const { unlockToken, lock } = usePortalUnlock()
  const ready = !!token && !!unlockToken
  async function run<T>(fn: (token: string, unlock: string) => Promise<T>): Promise<T> {
    try {
      return await fn(token!, unlockToken!)
    } catch (err) {
      if (err instanceof PortalLockedError) lock()
      throw err
    }
  }
  return { ready, run }
}
