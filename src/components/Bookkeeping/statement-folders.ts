import type { Statement } from '@/api/bookkeeping/statements'
import type { StartingDate } from '@/lib/starting-dates'
import i18n from '@/i18n'
import { money } from '@/lib/money'

/**
 * Statements filed in one folder per bank / card account. An account IS its name in the
 * books, so a folder is just the statements sharing `accountName`. Pure, so the grouping
 * is tested rather than eyeballed.
 */
export type StatementFolder = {
  /** The account name; null = the "Not sorted yet" folder. */
  account: string | null
  card: boolean
  statements: Statement[]
  /** Earliest and latest statement dates in the folder (YYYY-MM-DD), for the header. */
  from: string | null
  to: string | null
}

/** The server's fallback for a read statement with no account printed (`'Bank account'`). */
export const DEFAULT_ACCOUNT = 'Bank account'

/** A statement that has rows — the only kind that can be moved. */
export function isFiled(s: Statement): boolean {
  return s.status === 'DONE' || s.status === 'NEEDS_REVIEW'
}

/** The folder a statement belongs to; null while it has not been read. */
export function folderOf(s: Statement): string | null {
  if (!isFiled(s)) return s.accountName
  return s.accountName ?? DEFAULT_ACCOUNT
}

const newestFirst = (a: Statement, b: Statement) =>
  (b.periodEnd ?? b.createdAt).localeCompare(a.periodEnd ?? a.createdAt)

/** Folders sorted by name, statements newest first; the unsorted folder last. */
export function groupByAccount(statements: Statement[]): StatementFolder[] {
  const byName = new Map<string | null, Statement[]>()
  for (const s of statements) {
    const k = folderOf(s)
    byName.set(k, [...(byName.get(k) ?? []), s])
  }
  const folders = [...byName.entries()].map(([account, list]): StatementFolder => {
    // A statement that printed only its last day (BMO) still counts where it sits.
    const starts = list.map((s) => s.periodStart ?? s.periodEnd).filter((d): d is string => !!d).sort()
    const ends = list.map((s) => s.periodEnd).filter((d): d is string => !!d).sort()
    return {
      account,
      card: list.some((s) => s.accountKind === 'CREDIT_CARD'),
      statements: [...list].sort(newestFirst),
      from: starts[0] ?? null,
      to: ends[ends.length - 1] ?? null,
    }
  })
  return folders.sort((a, b) => {
    if (a.account === null) return 1
    if (b.account === null) return -1
    return a.account.localeCompare(b.account, undefined, { sensitivity: 'base' })
  })
}

/** A folder's identity for its open/closed state ("Not sorted yet" has no account). */
export const folderKey = (f: StatementFolder): string => f.account ?? '\u0000unsorted'

/**
 * Each account's starting balances, from every statement (not just the filtered ones), so
 * a folder's "Starts …" line never changes with the status chips.
 */
export function startsByFolder(statements: Statement[]): Map<string, StartingDate[]> {
  const out = new Map<string, StartingDate[]>()
  for (const s of statements) {
    const account = folderOf(s)
    if (!s.startingBalance || account === null) continue
    const { date, reason, derived, amount: raw } = s.startingBalance
    // The ledger amount; a card's is negative there — shown as the amount OWED, like its balance.
    // None = its opening was not read: the date only.
    const amount = raw === undefined ? undefined : (s.accountKind === 'CREDIT_CARD' ? -raw : raw) || 0
    const start: StartingDate = amount === undefined ? { date } : { date, amount, ...(derived && { derived }) }
    out.set(account, [...(out.get(account) ?? []), reason ? { ...start, reason } : start])
  }
  return out
}

/**
 * step2 (2026-11-12): where a read statement starts and ends, under its name on Bank feeds
 * ("Starts $1,200.00 · ends $1,450.00"; a card: "owes"), so an ending that does not carry
 * into the next statement can be seen. Null when it is not read or no balance is known.
 */
export function balanceLine(
  s: Pick<Statement, 'status' | 'accountKind' | 'openingBalance' | 'closingBalance' | 'endingBalance' | 'startingBalance'>,
): string | null {
  if (s.status !== 'DONE' && s.status !== 'NEEDS_REVIEW') return null
  const card = s.accountKind === 'CREDIT_CARD'
  // step2 (2026-11-13): an opening that was not read but starts the books was worked out.
  const worked = s.openingBalance == null && s.startingBalance?.derived ? s.startingBalance.amount : undefined
  const open = s.openingBalance ?? (worked === undefined ? null : (card ? -worked : worked) || 0)
  const end = s.endingBalance ?? s.closingBalance ?? null
  if (open === null && end === null) return null
  const at = (n: number | null) =>
    n === null
      ? i18n.t('books:statements.notRead')
      : card
        ? i18n.t('books:statements.owes', { amount: money(n) })
        : money(n)
  return i18n.t(worked === undefined ? 'books:statements.balanceLine' : 'books:statements.balanceLineWorked', {
    open: at(open),
    end: at(end),
  })
}
