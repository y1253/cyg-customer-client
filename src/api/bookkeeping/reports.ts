import { bookParams, http } from '../client'
import type { BookAuth } from './book'
import type { StartReason, StatementProblemKind } from './statements'

export type AccountType = 'ASSET' | 'LIABILITY' | 'EQUITY' | 'INCOME' | 'EXPENSE'

export type AccountBalance = {
  name: string
  type: AccountType
  /** The bank / card account itself — the cash side of every entry. */
  bank: boolean
  /** On the account's normal side: $50 of office supplies is +50, a refund lowers it. */
  balance: number
  count: number
  /** A statement account's currency (absent when its statements disagree). */
  currency?: string
  /** A foreign statement account's balance before conversion (`balance` is converted). */
  foreignBalance?: number
  /** A statement account: where its books start, up to the period's end (step2, 2026-11-12). */
  starts?: ReportStart[]
  /** step9 (2026-11-15): a statement account's open statement errors, every one. */
  errors?: AccountStatementError[]
}

/**
 * step9 (2026-11-15): one open error of a statement filed under an account, as the Balance
 * sheet and the Chart of accounts show it under the account's name.
 */
export type AccountStatementError = {
  statementId: number
  /** "Chase 4362 · Sep 2026". */
  statement: string
  kind: StatementProblemKind
  title: string
  text: string
  source: 'SYSTEM' | 'AI'
}

/**
 * Where a statement account's books start (the server's `ReportStart`): `amount` in the
 * account's own currency, on the side its balance is shown (a card's amount OWED).
 */
export type ReportStart = { date: string | null; amount?: number; derived?: StartDerived; reason?: StartReason }

/** How a start whose opening was not read got its amount (see `Statement.startingBalance`). */
export type StartDerived = 'CLOSING' | 'ZERO'

export type ReportLine = {
  name: string
  amount: number
  /** A statement account (bank / card) itself. */
  bank?: boolean
  /** Income statement only: the account's total per payee, largest first. */
  byName?: ReportLine[]
  /** A foreign statement account: its currency and `amount` before conversion. */
  currency?: string
  foreignAmount?: number
  /** Balance sheet, statement accounts: where its books start. More than one = a break. */
  starts?: ReportStart[]
  /** step9 (2026-11-15): a statement account's open statement errors, every one. */
  errors?: AccountStatementError[]
}

/** `GET /api/bookkeeping/reports` — chart of accounts + income statement for the period, balance sheet as of its end. */
export type Reports = {
  from: string | null
  to: string | null
  accounts: AccountBalance[]
  incomeStatement: {
    income: ReportLine[]
    totalIncome: number
    expenses: ReportLine[]
    totalExpenses: number
    netIncome: number
  }
  balanceSheet: {
    asOf: string | null
    assets: ReportLine[]
    totalAssets: number
    liabilities: ReportLine[]
    totalLiabilities: number
    equity: ReportLine[]
    totalEquity: number
    totalLiabilitiesAndEquity: number
    balanced: boolean
  }
  uncategorized: { count: number; amount: number }
  /** Accounts the customer moved to another section (they can be put back). */
  moved?: string[]
}

/** A report period as YYYY-MM-DD; null on either side = open-ended. */
export type Period = { from: string | null; to: string | null }

export async function fetchReports(auth: BookAuth, period: Period): Promise<Reports> {
  const qs = new URLSearchParams()
  if (period.from) qs.set('from', period.from)
  if (period.to) qs.set('to', period.to)
  return http({
    url: `/api/bookkeeping/reports${qs.size ? `?${qs}` : ''}`,
    params: bookParams(auth),
    token: auth.token,
  })
}
