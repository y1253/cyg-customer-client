import { bookParams, http } from '../client'
import type { BookAuth } from './book'

/** step8 (2026-12-17): what an accrual is. INVOICE / ESTIMATE = receivable (+), BILL / PURCHASE_ORDER = payable (−). */
export type AccrualType = 'INVOICE' | 'ESTIMATE' | 'BILL' | 'PURCHASE_ORDER'

export const isRecordOnly = (t: AccrualType | null | undefined): boolean => t === 'ESTIMATE' || t === 'PURCHASE_ORDER'

/** The synthetic statements that hold accruals (one per "<party> - Receivable|Payable" and month). */
export const ACCRUAL_SOURCE = 'ACCRUAL'

export type AccrualInput = {
  type: AccrualType
  /** step8 (2026-12-18): the customer's own type; its base type wins over `type`. */
  kindId?: number
  party: string
  /** YYYY-MM-DD; default today. */
  date?: string
  /** Positive; the type decides the sign. Default 0. */
  amount?: number
  /** Default: the name's own category. */
  category?: string
  description?: string
  docNumber?: string
  /** YYYY-MM-DD, '' clears it. */
  dueDate?: string
}

/** step8 (2026-12-17): an invoice / estimate / bill / purchase order added by hand. */
export async function createAccrual(auth: BookAuth, values: AccrualInput): Promise<{ id: number }> {
  return http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/accruals',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Its type never changes. */
export async function editAccrual(auth: BookAuth, id: number, values: Partial<Omit<AccrualInput, 'type'>>): Promise<void> {
  await http({
    method: 'PATCH',
    data: values,
    url: `/api/bookkeeping/accruals/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Deletes it with its splits. */
export async function deleteAccrual(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/accruals/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step8 (2026-12-18): the customer's own accrual type — a name on one of the four built-ins. */
export type AccrualKind = { id: number; name: string; baseType: AccrualType }

export const ACCRUAL_KINDS_KEY = ['bookkeeping', 'accrual-kinds']

export async function fetchAccrualKinds(auth: BookAuth): Promise<AccrualKind[]> {
  return http({ url: '/api/bookkeeping/accrual-kinds', params: bookParams(auth), token: auth.token })
}

/** `incoming` = receivable (money in); `posts` = affects the books. */
export async function createAccrualKind(
  auth: BookAuth,
  values: { name: string; incoming: boolean; posts: boolean },
): Promise<AccrualKind> {
  return http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/accrual-kinds',
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function renameAccrualKind(auth: BookAuth, id: number, name: string): Promise<void> {
  await http({
    method: 'PATCH',
    data: { name },
    url: `/api/bookkeeping/accrual-kinds/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteAccrualKind(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/accrual-kinds/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}
