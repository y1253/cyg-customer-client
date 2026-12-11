import { errorFrom, fetchWithAuth } from './client'

/** 2026-12-11: how the customer talks — this computer's mic (default) or a phone call we place. */
export type LiveVoice = 'WEB' | 'PHONE'

/**
 * Sends the browser's WebRTC offer; the answer comes back from OpenAI through our server.
 * 2026-12-11: `voice: 'PHONE'` — no offer: we call the customer (`sdp` comes back null).
 */
export async function startLiveSession(
  token: string,
  input: { sdp?: string; bookId?: number; voice?: LiveVoice },
): Promise<{ sessionId: number; sdp: string | null }> {
  const res = await fetchWithAuth(token, '/api/live/sessions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<{ sessionId: number; sdp: string | null }>
}

export async function stopLiveSession(token: string, id: number): Promise<void> {
  await fetchWithAuth(token, `/api/live/sessions/${id}/stop`, { method: 'POST' }).catch(() => undefined)
}

/** 2026-12-09: a screen recording from the bug button (no AI) — stopped with `stopLiveSession`. */
export async function startRecording(
  token: string,
  input: {
    type: 'BUG' | 'FEATURE'
    summary?: string
    details?: string
    bookId?: number
    /** 2026-12-11: PHONE = we call them; the phone says "Recording started" in `lang`. */
    voice?: LiveVoice
    lang?: 'en' | 'fr'
  },
): Promise<{ sessionId: number; maxMinutes: number }> {
  const res = await fetchWithAuth(token, '/api/live/sessions/record', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<{ sessionId: number; maxMinutes: number }>
}
