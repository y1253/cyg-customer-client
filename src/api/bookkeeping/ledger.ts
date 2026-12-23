import type { AxiosRequestConfig } from 'axios'
import { axiosInstance, bookParams, http } from '../client'
import type { ColumnFilter, SortState } from '@/lib/table-sort'
import type { AccrualType } from './accruals'
import type { BookAuth } from './book'
import type { EditScope } from './names'

export type LedgerTransaction = {
  /** Unique per row (`t:`, `s:` split, `o:` starting balance, `x:` tax line) — use as the React key. */
  key: string
  /** The transaction's id; on a tax row, the id of the row it taxes (a transaction or a split). */
  id: number
  /** On a split, and on a split's tax lines: the transaction it was split from. */
  splitOfId?: number
  /** step9 (2026-11-17): on a split of a split, the split it was cut from. */
  parentSplitId?: number
  /** step9 (2026-11-17): on a split, how deep it sits (0 = cut from the transaction). */
  depth?: number
  statementId: number
  pendingDate: string | null
  postingDate: string | null
  description: string
  /**
   * step11 part 6 (2026-11-29): the customer's / staff's own description of a transaction (what
   * QuickBooks shows as its memo); absent = the bank's `description`, which never changes.
   */
  memo?: string
  /** The payee / payer the AI read out of the description ("Walmart"); null when none. */
  name: string | null
  /** The receipt line the row is for ("Pampers") — the Product column. */
  itemName?: string | null
  /**
   * step2 (2026-11-15): a split filed under a sub-name of its name ("Walmart - Maintenance")
   * with that sub-name's category. `name` stays the parent name.
   */
  subName?: { id: number; name: string }
  /** step9: renamed ONE time — the name its description's rules give (it is an exception from it). */
  exception?: { main: string }
  amount: number
  offsetAccount: string
  debitAccount: string
  creditAccount: string
  /** The statement it came from, e.g. "Chase 4362 · Sep 2026". */
  statementLabel: string
  /**
   * `opening`: the statement's printed starting balance, offset to Owner's Loan.
   * `split`: a part split off the transaction above (by hand, or by a split rule), with its own name and
   * category; the transaction shows what is left of it.
   */
  kind?: 'opening' | 'split' | 'fx'
  /** step9 part 4: on a split a split rule wrote — that rule. */
  splitRule?: { id: number; name: string }
  /**
   * A row of a statement in another currency than the home one: its currency, the rate of its day (null = not
   * known yet) and the amount converted. An `fx` row is the revaluation at a foreign statement's end: 0 in its
   * currency, the home-currency difference to Exchange Gain or Loss.
   */
  currency?: string
  fxRate?: number | null
  homeAmount?: number
  /** On a transaction row: its receipts, cheques and voice notes. */
  attachments?: Array<{ id: number; kind: AttachmentKind; filename: string }>
  /**
   * step8 (2026-12-17): an accrual added by hand (and each split of it). ESTIMATE / PURCHASE_ORDER are on
   * record only — both sides are the receivable / payable and no total counts them.
   */
  accrual?: {
    type: AccrualType
    /** step8 (2026-12-18): the customer's own type it is — its id and name. */
    kindId?: number
    label?: string
    docNumber?: string
    dueDate?: string
  }
}

export type AttachmentKind =
  | 'RECEIPT'
  | 'CHECK'
  | 'AUDIO'
  | 'TEXT'
  | 'OTHER'
  /** step11b: a supplier's bill. */
  | 'INVOICE'
  | 'DEPOSIT_SLIP'
  /** step11b: not a payment — a letter, a request, a screenshot. Never matched. */
  | 'DOCUMENT'

export type ExportFormat = 'xlsx' | 'pdf'

/** How a row with no payee is listed (never stored — the DB keeps null). */
export const UNCLARIFIED_NAME = 'Unclarified name'

export async function fetchTransactions(auth: BookAuth): Promise<LedgerTransaction[]> {
  return http({ url: '/api/bookkeeping/transactions', params: bookParams(auth), token: auth.token })
}

/**
 * step11 (2026-11-23): what the ledger is narrowed to — filtered, searched, sorted and paged
 * on the SERVER (`GET transactions/page` / `…/summary`), so a big book never reaches the browser
 * whole. Undefined / null fields are left out.
 */
export interface LedgerQuery {
  q?: string
  statementIds?: number[] | null
  account?: string | null
  focusId?: number | null
  name?: string | null
  description?: string | null
  subNameId?: number | null
  from?: string | null
  to?: string | null
  filters?: Record<string, ColumnFilter>
  sort?: SortState | null
  /** Every family folded: Amount sorts / filters on the full bank amount. */
  folded?: boolean
  /** Transactions only, closest to this amount / day first ("Choose the transaction"). */
  near?: { amount?: number | null; date?: string | null }
  /**
   * step8 (2026-12-22, request #43): the families whose OTHER parts come back (`outside`) when
   * the account filter kept only some of them — 'all' or their top ids.
   */
  expand?: 'all' | number[] | null
}

/** step8 (2026-12-22, request #43): where a row sits in its split family (the transaction = 1). */
export interface SplitPart {
  index: number
  count: number
  topId: number
}

/**
 * A transaction row; `fullAmount` = its own amount plus all its splits (what it shows folded).
 * `splitPart` on every row of a family with splits; `outside` = a part of the family the
 * filter did not keep, shown only for reference (never counted).
 */
export type LedgerPageRow = LedgerTransaction & { fullAmount?: number; splitPart?: SplitPart; outside?: boolean }

export interface LedgerPage {
  rows: LedgerPageRow[]
  nextOffset: number | null
  families: number
}

export interface LedgerSummary {
  txCount: number
  splitCount: number
  allTx: number
  net: number
  homeNet: number | null
  isAgency: boolean
  families: number
  byCategory: Array<{ category: string; rows: number; total: number; homeTotal: number }>
}

function ledgerQueryString(query: LedgerQuery, extra: Record<string, string> = {}): string {
  const qs = new URLSearchParams(extra)
  const put = (k: string, v: string | number | null | undefined) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v))
  }
  put('q', query.q?.trim())
  if (query.statementIds?.length) put('statementIds', query.statementIds.join(','))
  put('account', query.account)
  put('focusId', query.focusId)
  put('name', query.name)
  put('description', query.description)
  put('subNameId', query.subNameId)
  put('from', query.from)
  put('to', query.to)
  if (query.filters && Object.keys(query.filters).length) put('filters', JSON.stringify(query.filters))
  if (query.sort) put('sort', JSON.stringify(query.sort))
  if (query.folded) put('folded', '1')
  if (query.near) {
    put('near', '1')
    put('nearAmount', query.near.amount)
    put('nearDate', query.near.date?.slice(0, 10))
  }
  if (query.expand === 'all') put('expand', 'all')
  else if (query.expand?.length) put('expand', query.expand.join(','))
  return qs.toString()
}

export async function fetchTransactionPage(
  auth: BookAuth,
  query: LedgerQuery,
  offset: number,
  limit = 100,
): Promise<LedgerPage> {
  const page = ledgerQueryString(query, { offset: String(offset), limit: String(limit) })
  return http({ url: `/api/bookkeeping/transactions/page?${page}`, params: bookParams(auth), token: auth.token })
}

export async function fetchTransactionSummary(auth: BookAuth, query: LedgerQuery): Promise<LedgerSummary> {
  return http({
    url: `/api/bookkeeping/transactions/summary?${ledgerQueryString(query)}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Fetches a protected file and hands it to the browser as a download. */
async function saveBlob(config: AxiosRequestConfig, fallbackName: string): Promise<void> {
  const res = await axiosInstance.request<Blob>({ ...config, responseType: 'blob' })
  const blob = res.data
  const disposition = String(res.headers['content-disposition'] ?? '')
  const name = /filename="([^"]+)"/.exec(disposition)?.[1] ?? fallbackName
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** The whole ledger — every statement combined — as Excel or PDF. */
export async function downloadLedger(auth: BookAuth, format: ExportFormat): Promise<void> {
  await saveBlob(
    { url: '/api/bookkeeping/export', params: { format, ...bookParams(auth) }, token: auth.token },
    `ledger.${format}`,
  )
}

/** Change one ledger row's name and/or category — only that row, or always for its payee. */
export async function editTransaction(
  auth: BookAuth,
  id: number,
  values: { name: string | null; category: string | null; scope: EditScope; replace?: boolean },
): Promise<void> {
  await http({
    method: 'PATCH',
    data: values,
    url: `/api/bookkeeping/transactions/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step2 (2026-11-15): a transaction's Product column ('' clears it). */
export async function setProduct(auth: BookAuth, id: number, itemName: string): Promise<void> {
  await http({
    method: 'PATCH',
    data: { itemName },
    url: `/api/bookkeeping/transactions/${id}/product`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step11 part 6: a transaction's own description ('' = back to the bank's). */
export async function setMemo(auth: BookAuth, id: number, memo: string): Promise<{ memo: string | null }> {
  return http({
    method: 'PATCH',
    data: { memo },
    url: `/api/bookkeeping/transactions/${id}/memo`,
    params: bookParams(auth),
    token: auth.token,
  })
}
