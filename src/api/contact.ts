import { ApiError, http } from './client'

export type ContactValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  title: string
  message: string
  /** Honeypot — rendered off-screen, so only a bot fills it in. */
  website: string
}

const FALLBACK = 'Oops! Something went wrong while submitting the form.'

/**
 * `POST /api/contact` on the customer server, which emails office@cygfinance.com.
 * Throws an Error whose message is safe to show the visitor: the server's own wording
 * for a 429/503, the first validation message for a 400, otherwise a generic line.
 */
export async function submitContact(values: ContactValues): Promise<void> {
  try {
    await http({ method: 'POST', url: '/api/contact', data: values, anonymous: true })
  } catch (e) {
    // No answer, or a 5xx other than 503 (`ApiError.body` is null then): the generic line.
    if (!(e instanceof ApiError) || e.status === 0) throw new Error(FALLBACK)
    const body = e.body as { message?: string | string[] } | null
    const message = Array.isArray(body?.message) ? body.message[0] : body?.message
    throw new Error(message ?? FALLBACK)
  }
}
