import { bookParams, http } from '../client'
import type { BookAuth } from './book'
import type { EditScope } from './names'

/**
 * One hand-made split as the customer edits it: `amount` is positive, it takes the transaction's sign.
 * `itemName` is the receipt line it is for; `always` remembers that item's category for later receipts.
 */
export type SplitInput = {
  id?: number
  name: string | null
  itemName?: string | null
  category: string
  amount: number
  always?: boolean
}

/** A transaction's whole set of splits: listed ones kept or made, the rest removed (empty = un-split). */
export async function saveSplits(auth: BookAuth, id: number, splits: SplitInput[]): Promise<void> {
  await http({
    method: 'PUT',
    data: { splits },
    url: `/api/bookkeeping/transactions/${id}/splits`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step2 (2026-11-15): one split edited in place — only the fields sent change. */
export interface SplitEdit {
  /** Positive, as typed (with its tax); 0 allowed. */
  amount?: number
  name?: string
  /** ONCE = this split only; ALWAYS = the transaction's description goes to the name. */
  nameScope?: EditScope
  replace?: boolean
  category?: string
  /** ALL = the name's category (the transaction too); SUB = this split, as a sub-name. */
  categoryScope?: 'ALL' | 'SUB'
  /** '' clears it. */
  itemName?: string
  always?: boolean
}

/**
 * step2 (2026-11-15): Split = one more split at $0.00, a copy of the row clicked.
 * step8 (2026-12-18): `count` = that many identical rows.
 */
export async function duplicateSplit(auth: BookAuth, id: number, count = 1): Promise<{ id: number; ids: number[] }> {
  return http({
    method: 'POST',
    data: { count },
    url: `/api/bookkeeping/transactions/${id}/splits/duplicate`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step12 (2026-11-22): what a one-time split by a split group / rule did. */
export type OneTimeSplitResult = {
  /** Transactions cut now. */
  split: number
  /** Transactions it had already cut, or with nothing left to cut. */
  skipped: number
}

/**
 * step12 (2026-11-22): a ONE-TIME split from the ledger — a split group or one rule cuts this transaction (ONE)
 * or every existing row of its name (NAME). No pick is saved on the name.
 */
export async function applySplitRule(
  auth: BookAuth,
  id: number,
  body: ({ groupId: number } | { agencyId: number }) & { scope: 'ONE' | 'NAME' },
): Promise<OneTimeSplitResult> {
  return http({
    method: 'POST',
    data: body,
    url: `/api/bookkeeping/transactions/${id}/split-rule`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function editSplit(auth: BookAuth, id: number, values: SplitEdit): Promise<void> {
  await http({
    method: 'PATCH',
    data: values,
    url: `/api/bookkeeping/transactions/${id}/split`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteSplit(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/transactions/${id}/split`,
    params: bookParams(auth),
    token: auth.token,
  })
}
