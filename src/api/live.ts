import { errorFrom, fetchWithAuth } from './client'

export type LiveStatus = 'ACTIVE' | 'PROCESSING' | 'DONE' | 'FAILED'

/** 2026-12-08: one live assistance session (shared tab + voice), as Building together lists it. */
export type LiveSession = {
  id: number
  status: LiveStatus
  startedAt: string
  endedAt: string | null
  durationSec: number | null
  summary: string | null
  hasVideo: boolean
  voiceChannel: string
  /** The request that came out of it. */
  request: { id: number; summary: string; status: string } | null
}

export type LiveTranscriptLine = { t: number; who: 'USER' | 'AGENT' | 'ACTION'; text: string }

export async function fetchLiveSessions(token: string): Promise<LiveSession[]> {
  const res = await fetchWithAuth(token, '/api/live/sessions')
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<LiveSession[]>
}

export async function fetchLiveTranscript(token: string, id: number): Promise<LiveTranscriptLine[]> {
  const res = await fetchWithAuth(token, `/api/live/sessions/${id}/transcript`)
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<LiveTranscriptLine[]>
}

/** Sends the browser's WebRTC offer; the answer comes back from OpenAI through our server. */
export async function startLiveSession(
  token: string,
  input: { sdp: string; bookId?: number },
): Promise<{ sessionId: number; sdp: string }> {
  const res = await fetchWithAuth(token, '/api/live/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<{ sessionId: number; sdp: string }>
}

export async function stopLiveSession(token: string, id: number): Promise<void> {
  await fetchWithAuth(token, `/api/live/sessions/${id}/stop`, { method: 'POST' }).catch(() => undefined)
}

/** 2026-12-09: a screen recording from the bug button (no AI) — stopped with `stopLiveSession`. */
export async function startRecording(
  token: string,
  input: { type: 'BUG' | 'FEATURE'; summary?: string; details?: string; bookId?: number },
): Promise<{ sessionId: number; maxMinutes: number }> {
  const res = await fetchWithAuth(token, '/api/live/sessions/record', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<{ sessionId: number; maxMinutes: number }>
}
