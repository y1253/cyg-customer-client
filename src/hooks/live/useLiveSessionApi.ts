import { useMemo } from 'react'
import { startLiveSession, startRecording, stopLiveSession } from '@/api/live'
import { useAuth } from '@/context/AuthContext'

type StartInput = Parameters<typeof startLiveSession>[1]
type RecordInput = Parameters<typeof startRecording>[1]

/**
 * The live-session calls with the signed-in customer's token, for `LiveProvider`. Plain
 * functions (not mutations): the provider awaits them inside its own click handlers. A new
 * object only when the token changes, so the provider's callbacks keep their identity.
 */
export function useLiveSessionApi() {
  const { token } = useAuth()
  return useMemo(
    () => ({
      start: (input: StartInput) => startLiveSession(token!, input),
      startRecording: (input: RecordInput) => startRecording(token!, input),
      stop: (id: number) => stopLiveSession(token!, id),
    }),
    [token],
  )
}
