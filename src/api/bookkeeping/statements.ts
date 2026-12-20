import i18n from '@/i18n'
import { bookParams, http, openInNewTab, uploadWithProgress } from '../client'
import { ACCRUAL_SOURCE } from './accruals'
import type { BookAuth } from './book'
import type { StartDerived } from './reports'

/** UPLOADED = not read yet; reading starts when the customer clicks Generate. */
export type StatementStatus = 'UPLOADED' | 'PENDING' | 'PROCESSING' | 'DONE' | 'FAILED' | 'NEEDS_REVIEW'

export type Statement = {
  id: number
  filename: string
  sizeBytes: number
  status: StatementStatus
  error: string | null
  /** step2: the raw failure behind `error` (FAILED only) — shown under Details. */
  errorDetail?: string | null
  /** step8: the checks against the bank's totals that failed, in words (NEEDS_REVIEW only). */
  checks?: string[]
  /** step8: what the customer said was wrong with it (its chat) — used on every re-read. */
  customerNote?: string | null
  accountName: string | null
  /** BANK | CREDIT_CARD (null = read before it was recorded). */
  accountKind?: string | null
  /** ISO code of its amounts as read; null = not printed (the home currency). */
  currency?: string | null
  /** What it is converted from: the currency set for its account, else `currency`. */
  accountCurrency?: string | null
  bankName: string | null
  /** "Chase 4362 · Sep 2026" — the same label every ledger row of it shows. */
  label: string
  periodStart: string | null
  periodEnd: string | null
  transactionCount: number
  createdAt: string
  processedAt: string | null
  /** The customer filed it under this account themselves (a Retry keeps it there). */
  movedByCustomer?: boolean
  /** UPLOAD | SMS | WHATSAPP | EMAIL | PLAID (a month built from a connected bank — no file). */
  source?: string
  /**
   * Set when this statement STARTS its account's books — a "Starting balance" row in the
   * ledger. Only the statements list carries it.
   */
  /** `derived` (step2, 2026-11-13): its opening was not read — worked out from its closing balance (CLOSING), or $0 (ZERO). */
  startingBalance?: { date: string | null; amount?: number; derived?: StartDerived; reason?: StartReason } | null
  /**
   * step2 (2026-11-11): what is wrong with it, said plainly (null = nothing): its rows don't
   * match its balance, it doesn't carry over from the previous statement, statements are
   * missing before it, or no balance could be read.
   */
  problem?: StatementProblem | null
  /**
   * step9 (2026-11-15): every open problem, SAVED on the server (`StatementError`), worst
   * first — `problem` is the first. Only the statements list carries it.
   */
  errors?: StatementError[]
  /** step2 (2026-11-12): the printed balances as read (null = not read). */
  openingBalance?: number | null
  closingBalance?: number | null
  /** Where it ends: the printed closing, else opening ± its rows (a card: the amount owed). */
  endingBalance?: number | null
}

export type StatementProblemKind =
  | 'BALANCE'
  | 'ENDING'
  | 'RUNNING'
  | 'MISMATCH'
  | 'MISSING'
  | 'NO_OPENING'
  | 'NO_BALANCES'
  /** step9: recorded by the AI (no check sees it). */
  | 'OTHER'

export type StatementProblem = { kind: StatementProblemKind; title: string; text: string }

/** step9: one saved statement error. `source` SYSTEM = a check found it, AI = the AI recorded it. */
export interface StatementError {
  id: number
  statementId: number
  kind: StatementProblemKind
  title: string
  text: string
  source: 'SYSTEM' | 'AI'
  createdAt: string
}

/**
 * Why an account starts again at a statement (the server's `StartReason`): MISSING = no
 * statement covers `from` – `to` (`to` null = up to a statement that printed no start);
 * MISMATCH = the periods touch, but the previous closing is not this opening.
 */
export type StartReason =
  | {
      kind: 'MISSING'
      previousStatementId: number
      from: string
      to: string | null
      /** Where the previous statement ended / this one opens (step2, 2026-11-12). */
      previousClosing?: number | null
      opening?: number | null
    }
  | {
      kind: 'MISMATCH'
      previousStatementId: number
      previousEnd: string | null
      previousClosing: number | null
      opening: number
    }
  /** The statement before it needs review (out of the books), so the books start again here. */
  | { kind: 'REVIEW'; previousStatementId: number; previousEnd: string | null }

/** Server-side ceilings — mirrored so the picker can refuse before uploading. */
export const MAX_STATEMENT_BYTES = 50 * 1024 * 1024

/** Files per request. The client sends batches, so a customer can upload any number. */
export const UPLOAD_BATCH = 10

/** Statements we could not read: failed outright, or read but not adding up (needs review). */
export const unreadable = (s: Statement): boolean => s.status === 'FAILED' || s.status === 'NEEDS_REVIEW'

/** step2: could not be read, or read with a problem the customer should fix (`problem`). */
export const hasProblem = (s: Statement): boolean => unreadable(s) || !!s.problem

/**
 * A problem statement "Re-read all" takes — the server's twin is `rereadable` in
 * bookkeeping.service.ts. Never a bank-feed month, nor a MISSING gap (only uploading the
 * missing statement fixes that).
 */
export function rereadable(s: Pick<Statement, 'status' | 'source' | 'problem'>): boolean {
  // step11 part 8: a month brought in from QuickBooks has no file to read either.
  // step8 (2026-12-17): nor an accrual month.
  if (s.source === 'PLAID' || s.source === 'QUICKBOOKS' || s.source === ACCRUAL_SOURCE) return false
  if (s.status === 'FAILED' || s.status === 'NEEDS_REVIEW') return true
  return s.status === 'DONE' && !!s.problem && s.problem.kind !== 'MISSING'
}

export function isBusy(s: Statement): boolean {
  return s.status === 'PENDING' || s.status === 'PROCESSING'
}

export async function fetchStatements(auth: BookAuth): Promise<Statement[]> {
  return http({ url: '/api/bookkeeping/statements', params: bookParams(auth), token: auth.token })
}

/**
 * One batch of PDFs, reporting the upload's progress — a batch of scanned statements can
 * be tens of megabytes.
 */
export function uploadStatements(
  auth: BookAuth,
  files: File[],
  onProgress: (fraction: number) => void,
): Promise<Statement[]> {
  const form = new FormData()
  files.forEach((f) => form.append('files', f, f.name))
  return uploadWithProgress<Statement[]>(
    { url: '/api/bookkeeping/statements', params: bookParams(auth), token: auth.token, data: form },
    onProgress,
    {
      logInAgain: i18n.t('books:api.logInAgain'),
      tooLarge: i18n.t('books:api.tooLarge'),
      failed: i18n.t('books:api.uploadFailed'),
      network: i18n.t('books:api.uploadNetwork'),
    },
  )
}

export async function deleteStatement(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/statements/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function retryStatement(auth: BookAuth, id: number): Promise<Statement> {
  return http({
    method: 'POST',
    url: `/api/bookkeeping/statements/${id}/retry`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** "Re-read all" under the Problems filter: every statement `rereadable` says, read again. */
export async function retryProblemStatements(auth: BookAuth): Promise<{ queued: number }> {
  return http({
    method: 'POST',
    url: '/api/bookkeeping/statements/retry-problems',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** File a statement under another account (the folder it was dragged into). */
export async function moveStatement(auth: BookAuth, id: number, accountName: string): Promise<Statement> {
  return http({
    method: 'PATCH',
    data: { accountName },
    url: `/api/bookkeeping/statements/${id}/account`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Opens the original uploaded PDF in a new tab (the route needs the Bearer token, so no plain link). */
export async function openOriginal(auth: BookAuth, id: number): Promise<void> {
  return openInNewTab({
    url: `/api/bookkeeping/statements/${id}/file`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Reads every not-yet-read statement. */
export async function generate(auth: BookAuth): Promise<{ queued: number; taxing: boolean }> {
  return http({
    method: 'POST',
    url: '/api/bookkeeping/generate',
    params: bookParams(auth),
    token: auth.token,
  })
}
