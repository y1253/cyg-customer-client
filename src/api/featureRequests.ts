import { errorFrom, fetchWithAuth } from './client'

/** Shown as Submitted (OPEN), Viewed, Planned, Complete (DONE), Declined. */
export type FeatureStatus = 'OPEN' | 'VIEWED' | 'PLANNED' | 'DONE' | 'DECLINED'
/** 2026-12-09: a bug report or a feature request. */
export type FeatureType = 'BUG' | 'FEATURE'

/** 2026-12-13: how a request's status updates reach them. */
export type RequestContactMethod = 'CALL' | 'SMS' | 'EMAIL'
export const REQUEST_CONTACT_METHODS: readonly RequestContactMethod[] = ['CALL', 'SMS', 'EMAIL']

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
  /** step8 (2026-12-20, request #36): the team's comments, oldest first. */
  comments: { id: number; text: string; createdAt: string }[]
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
  /** step8: its place in line (1 = next); null once it is complete or declined. Never how many are in line. */
  queuePosition: number | null
  /** 2026-12-13: how THEY chose to hear about it; null = their account's choice. */
  contactMethod: RequestContactMethod | null
  /** 2026-12-13: what their account's choice is now (what null means). */
  defaultContact: RequestContactMethod
  /** A screen recording the AI is still writing up (no request yet — negative id). */
  writing: boolean
  /** 2026-12-12: THEIR OWN recordings of it (a screen recording / a live session's piece). */
  videos: RequestVideo[]
  /** 2026-12-13: the files THEY attached (documents, pictures …). */
  attachments: RequestFile[]
}

/** 2026-12-13: one of their files on a request. */
export type RequestFile = { id: number; filename: string; mimeType: string; sizeBytes: number }

/** One of their own video pieces of a request. */
export type RequestVideo = { id: number; status: 'PROCESSING' | 'DONE' | 'FAILED' }

export async function fetchFeatureRequests(token: string): Promise<FeatureRequest[]> {
  const res = await fetchWithAuth(token, '/api/feature-requests')
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<FeatureRequest[]>
}

/**
 * A request typed on Building together or the bug button (the AI files the others).
 * 2026-12-13: sent as a form, with the files they attached (up to 10).
 */
export async function createFeatureRequest(
  token: string,
  input: { summary: string; request?: string; type?: FeatureType },
  files: File[] = [],
): Promise<FeatureRequest> {
  const form = new FormData()
  form.append('summary', input.summary)
  if (input.request) form.append('request', input.request)
  if (input.type) form.append('type', input.type)
  for (const f of files) form.append('files', f, f.name)
  const res = await fetchWithAuth(token, '/api/feature-requests', { method: 'POST', body: form })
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

/** 2026-12-13: how they hear about this request's status — null = back to their account's choice. */
export async function setRequestContact(
  token: string,
  id: number,
  method: RequestContactMethod | null,
): Promise<FeatureRequest> {
  const res = await fetchWithAuth(token, `/api/feature-requests/${id}/contact`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ method }),
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<FeatureRequest>
}

/** A 30-minute URL that plays one of their own videos (a `<video>` sends no auth header). */
export async function fetchRequestVideoUrl(token: string, videoId: number): Promise<string> {
  const res = await fetchWithAuth(token, `/api/feature-requests/videos/${videoId}/link`)
  if (!res.ok) throw await errorFrom(res)
  return ((await res.json()) as { url: string }).url
}

/** 2026-12-13: more files on a request they asked (at most 10 in all). */
export async function addRequestFiles(token: string, requestId: number, files: File[]): Promise<FeatureRequest> {
  const form = new FormData()
  for (const f of files) form.append('files', f, f.name)
  const res = await fetchWithAuth(token, `/api/feature-requests/${requestId}/attachments`, {
    method: 'POST',
    body: form,
  })
  if (!res.ok) throw await errorFrom(res)
  return res.json() as Promise<FeatureRequest>
}

/** 2026-12-13: remove one of their files. */
export async function deleteRequestFile(token: string, fileId: number): Promise<void> {
  const res = await fetchWithAuth(token, `/api/feature-requests/attachments/${fileId}`, { method: 'DELETE' })
  if (!res.ok) throw await errorFrom(res)
}

/** 2026-12-13: open one of their files in a new tab (fetched with their token, shown as a blob). */
export async function openRequestFile(token: string, fileId: number): Promise<void> {
  // Open the tab synchronously, inside the click, or popup blockers eat it.
  const tab = window.open('', '_blank')
  const res = await fetchWithAuth(token, `/api/feature-requests/attachments/${fileId}`)
  if (!res.ok) {
    tab?.close()
    throw await errorFrom(res)
  }
  const url = URL.createObjectURL(await res.blob())
  if (tab) tab.location.href = url
  else window.location.href = url
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
