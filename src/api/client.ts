import axios, { type AxiosRequestConfig } from 'axios'
import i18n from '@/i18n'

/** localStorage keys for the signed-in customer. */
export const TOKEN_KEY = 'customerToken'
export const CUSTOMER_KEY = 'customer'

/**
 * A 401 on an authenticated request means the token expired or the account is gone:
 * forget the session and send the visitor to the login page.
 */
export function handleUnauthorized(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(CUSTOMER_KEY)
  window.location.href = '/login'
}

/**
 * 2026-11-25: what a 402 `SUBSCRIPTION_REQUIRED` does. The dashboard registers its own
 * (refetch the subscription + go to the Subscribe page without a reload); before it has,
 * a full page load to the Subscribe page.
 */
let onSubscriptionRequired: (() => void) | null = null

export function setSubscriptionRequiredHandler(handler: (() => void) | null): void {
  onSubscriptionRequired = handler
}

function handleSubscriptionRequired(): void {
  if (onSubscriptionRequired) onSubscriptionRequired()
  else if (window.location.pathname !== '/dashboard/subscribe') window.location.href = '/dashboard/subscribe'
}

const fallback = () => i18n.t('auth:errors.fallback')

/** A failed API call: the message to show, plus the HTTP status and the body it came with. */
export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(message: string, status: number, body: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

/**
 * The server's own message for a 4xx or 503 (the first one, for a validation array), or a
 * generic line — never a 5xx's internals. The status and the body ride along (`ApiError`),
 * so a caller can act on a structured answer such as a 409.
 */
function apiErrorOf(status: number, body: unknown): ApiError {
  const raw = (body ?? null) as { message?: string | string[] } | null
  const message = Array.isArray(raw?.message) ? raw.message[0] : raw?.message
  const shown = status < 500 || status === 503
  return new ApiError(shown ? (message ?? fallback()) : fallback(), status, shown ? body ?? null : null)
}

/** True when a 402 answer is the locked-account one. */
function isSubscriptionRequired(body: unknown): boolean {
  return (body as { code?: string } | null)?.code === 'SUBSCRIPTION_REQUIRED'
}

// ---------------------------------------------------------------------------
// axios: the ONE HTTP client every api file uses. Only the live-assistance
// WebSocket (`lib/live-socket.ts`) talks to the server any other way.
// ---------------------------------------------------------------------------

/** Relative `/api/...` paths, as with `fetch` (Vite / nginx proxy `/api`). */
export const axiosInstance = axios.create()

declare module 'axios' {
  interface AxiosRequestConfig {
    /** The session to send (the caller's token); unset = the one `AuthContext` keeps. */
    token?: string
    /** A public call (login, signup, contact form …): no token, so a 401 never signs anyone out. */
    anonymous?: boolean
  }
}

// The customer's token on every call but the public ones. Only a call that carried a
// token is "signed out" by a 401 (below) — a stale token can never bounce the login page.
axiosInstance.interceptors.request.use((config) => {
  if (config.anonymous) return config
  const token = config.token ?? localStorage.getItem(TOKEN_KEY)
  if (token !== null) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

/** One call's answer body; failures throw `ApiError` (see the interceptors). */
export function http<T>(config: AxiosRequestConfig): Promise<T> {
  return axiosInstance.request<T>(config).then((res) => res.data)
}

/** True for a failure with no answer at all (offline, proxy) — `ApiError` status 0. */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 0
}

/** An error body read as JSON — a `responseType: 'blob'` call gets its error as a Blob. */
async function errorBody(data: unknown): Promise<unknown> {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try {
      return JSON.parse(await data.text())
    } catch {
      return null
    }
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data)
    } catch {
      return null
    }
  }
  return data ?? null
}

// A 401 on a signed-in call signs out,
// a 402 SUBSCRIPTION_REQUIRED goes to the Subscribe page, and every failure is an
// `ApiError` with the same message rules. A network failure (no answer) gets the
// generic message. A cancelled request is passed on as is.
axiosInstance.interceptors.response.use(
  (res) => res,
  async (error: unknown) => {
    if (axios.isCancel(error) || !axios.isAxiosError(error)) throw error
    const res = error.response
    if (!res) throw new ApiError(fallback(), 0, null)
    const body = await errorBody(res.data)
    if (res.status === 401 && error.config?.headers?.Authorization) handleUnauthorized()
    if (res.status === 402 && isSubscriptionRequired(body)) handleSubscriptionRequired()
    throw apiErrorOf(res.status, body)
  },
)

/** The book a bookkeeping call is for, as query params: `bookId`, else `companyId`, else nothing (the default book). */
export function bookParams(book: { bookId?: number | null; companyId: number | null }): Record<string, number> {
  if (book.bookId) return { bookId: book.bookId }
  if (book.companyId !== null) return { companyId: book.companyId }
  return {}
}

/**
 * A REST resource at `endpoint`. Generic on purpose: no endpoint-specific methods — pass
 * `params`, `responseType`, `onUploadProgress` … through `config`.
 */
export class APIClient<T> {
  private readonly endpoint: string

  constructor(endpoint: string) {
    this.endpoint = endpoint
  }

  private url(id?: number | string): string {
    return id === undefined ? this.endpoint : `${this.endpoint}/${id}`
  }

  getAll = (config?: AxiosRequestConfig) =>
    axiosInstance.get<T[]>(this.endpoint, config).then((res) => res.data)

  get = (id: number | string, config?: AxiosRequestConfig) =>
    axiosInstance.get<T>(this.url(id), config).then((res) => res.data)

  post = <TBody = Partial<T>, TResult = T>(data: TBody, config?: AxiosRequestConfig) =>
    axiosInstance.post<TResult>(this.endpoint, data, config).then((res) => res.data)

  put = <TBody = Partial<T>>(id: number | string, data: TBody, config?: AxiosRequestConfig) =>
    axiosInstance.put<T>(this.url(id), data, config).then((res) => res.data)

  patch = <TBody = Partial<T>>(id: number | string, data: TBody, config?: AxiosRequestConfig) =>
    axiosInstance.patch<T>(this.url(id), data, config).then((res) => res.data)

  delete = (id: number | string, config?: AxiosRequestConfig) =>
    axiosInstance.delete<void>(this.url(id), config).then(() => undefined)
}

/** A file the API serves (it needs the token, so no plain link), as an object URL. */
export async function blobUrl(config: AxiosRequestConfig): Promise<string> {
  return URL.createObjectURL(await http<Blob>({ ...config, responseType: 'blob' }))
}

/**
 * Opens a file the API serves in a new tab. Call it straight from the click: the tab is
 * opened before the first `await`, or popup blockers eat it.
 */
export async function openInNewTab(config: AxiosRequestConfig): Promise<void> {
  const tab = window.open('', '_blank')
  let url: string
  try {
    url = await blobUrl(config)
  } catch (e) {
    tab?.close()
    throw e
  }
  if (tab) tab.location.href = url
  else window.location.href = url
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

/** What an upload says when it fails — each upload has its own words. */
export type UploadMessages = {
  /** A 401: the session ended (it is signed out first). */
  logInAgain: string
  /** A 413; unset = the server's message like any other failure. */
  tooLarge?: string
  /** A failure with no message of the server's. */
  failed: string
  /** No answer at all. */
  network: string
}

/**
 * A multipart upload that reports progress (0–1) — a batch of scans can be tens of MB.
 * Errors are read here, not by the interceptor, so a 5xx still shows the server's own
 * message (as the XHR uploads did) and the caller gets a plain `Error`.
 */
export async function uploadWithProgress<T>(
  config: AxiosRequestConfig,
  onProgress: (fraction: number) => void,
  messages: UploadMessages,
): Promise<T> {
  let res
  try {
    res = await axiosInstance.request<T>({
      method: 'POST',
      ...config,
      validateStatus: () => true,
      onUploadProgress: (e) => {
        if (e.total) onProgress(e.loaded / e.total)
      },
    })
  } catch {
    throw new Error(messages.network)
  }
  if (res.status >= 200 && res.status < 300) return res.data
  if (res.status === 401 && !config.anonymous) {
    handleUnauthorized()
    throw new Error(messages.logInAgain)
  }
  if (res.status === 413 && messages.tooLarge) throw new Error(messages.tooLarge)
  const message = ((await errorBody(res.data)) as { message?: string | string[] } | null)?.message
  throw new Error((Array.isArray(message) ? message[0] : message) ?? messages.failed)
}
