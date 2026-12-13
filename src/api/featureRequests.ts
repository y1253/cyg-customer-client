import { errorFrom, fetchWithAuth } from './client'

/** Shown as Submitted (OPEN), Viewed, Planned, Complete (DONE), Declined. */
export type FeatureStatus = 'OPEN' | 'VIEWED' | 'PLANNED' | 'DONE' | 'DECLINED'
/** 2026-12-09: a bug report or a feature request. */
export type FeatureType = 'BUG' | 'FEATURE'

/** Not finished yet — the bug button's badge counts these. */
export const INCOMPLETE: readonly FeatureStatus[] = ['OPEN', 'VIEWED', 'PLANNED']

/** step12e: something the customer asked for — a feature we don't have yet, or a bug. */
export type FeatureRequest = {
  id: number
  summary: string
  /** What THEY asked, in their own words (a request may be shared with others who asked the same). */
  request: string
  status: FeatureStatus
  type: FeatureType
  /** The team's note to them. */
  staffNote: string | null
  /** BOT | SMS | … | FORM (typed) | LIVE (live assistance) | RECORD (a screen recording). */
  channel: string
  /** The book they asked from. */
  book: string | null
  /** Submitted. */
  createdAt: string
  updatedAt: string
  viewedAt: string | null
  plannedAt: string | null
  declinedAt: string | null
  doneAt: string | null
  /** step8: how many people asked for it (you included). */
  people: number
  /** step8: its place in line (1 = next); null once it is complete or declined. */
  queuePosition: number | null
  /** step8: how many requests are in line. */
  queueTotal: number
  /** A screen recording the AI is still writing up (no request yet — negative id). */
  writing: boolean
  /** 2026-12-12: THEIR OWN recordings of it (a screen recording / a live session's piece). */
  videos: RequestVideo[]
}

/** One of their own video pieces of a request. */
export type RequestVideo = { id: number; status: 'PROCESSING' | 'DONE' | 'FAILED' }

export async function fetchFeatureRequests(token: string): Promise<FeatureRequest[]> {
  const res = await fetchWithAuth(token, '/api/feature-requests')
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<FeatureRequest[]>
}

/** A request typed on Building together or the bug button (the AI files the others). */
export async function createFeatureRequest(
  token: string,
  input: { summary: string; request?: string; type?: FeatureType },
): Promise<FeatureRequest> {
  const res = await fetchWithAuth(token, '/api/feature-requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<FeatureRequest>
}

/**
 * 2026-12-12: delete their request — the request itself when only they asked, else only
 * them from it (the others keep it).
 */
export async function deleteFeatureRequest(token: string, id: number): Promise<{ deleted: 'REQUEST' | 'LINK' }> {
  const res = await fetchWithAuth(token, `/api/feature-requests/${id}`, { method: 'DELETE' })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<{ deleted: 'REQUEST' | 'LINK' }>
}

/** A 30-minute URL that plays one of their own videos (a `<video>` sends no auth header). */
export async function fetchRequestVideoUrl(token: string, videoId: number): Promise<string> {
  const res = await fetchWithAuth(token, `/api/feature-requests/videos/${videoId}/link`)
  if (!res.ok) throw await errorFrom(res)
  return ((await res.json()) as { url: string }).url
}
