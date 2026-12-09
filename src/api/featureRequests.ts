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
  /** What they asked, in their own words. */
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
  /** Its video (a screen recording or a live session): PROCESSING while it is being made. */
  video: { status: 'ACTIVE' | 'PROCESSING' | 'DONE' | 'FAILED'; hasVideo: boolean } | null
}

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

/** A short-lived URL the `<video>` plays (it cannot send the sign-in header). */
export async function fetchRequestVideoUrl(token: string, id: number): Promise<string> {
  const res = await fetchWithAuth(token, `/api/feature-requests/${id}/video-link`)
  if (!res.ok) throw await errorFrom(res)
  return ((await res.json()) as { url: string }).url
}
