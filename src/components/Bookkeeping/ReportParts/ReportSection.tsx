import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { AccountType, ReportLine } from '@/api/bookkeeping/reports'
import { startingDatesList, startingNote } from '@/lib/starting-dates'
import { AccountDropSection } from '../AccountDropSection'
import { AccountMoveMenu } from '../AccountMoveMenu'
import { dragProps } from '../account-move'
import { canRenameAccount } from '@/lib/account-names'
import { ReportRow } from './ReportRow'

/** Net income to date — a figure, not an account: never opened or moved. */
export const RETAINED_EARNINGS = 'Retained Earnings'

/**
 * A section of a statement: heading, one line per account, and its total.
 * - `onOpen`: an account's row opens its ledger (click).
 * - a line with `byName` shows its total per payee on hover (the income statement).
 * - `type` + `onMove`: rows can be dragged to another section (or "Move to…").
 */
export function ReportSection({
  title,
  lines,
  total,
  totalLabel,
  empty,
  onOpen,
  type,
  onMove,
  moved,
  onMerge,
  onRename,
  onAskStarts,
}: {
  title: string
  lines: ReportLine[]
  total: number
  totalLabel: string
  empty?: string
  onOpen?: (line: ReportLine) => void
  type?: AccountType
  onMove?: (account: string, type: AccountType | null) => void
  /** Accounts the customer already moved (they can be put back). */
  moved?: ReadonlySet<string>
  /** step8: an account dropped on another's row is merged into it (after a confirm). */
  onMerge?: (from: string, into: string, bank: boolean) => void
  /** step2: rename an account in place (its pencil); throws to keep the field open. */
  onRename?: (from: string, to: string) => Promise<unknown>
  /** step2: an account with more than one starting date gets "Ask AI" (its statements' chat). */
  onAskStarts?: (account: string, note: string) => void
}) {
  const { t } = useTranslation(['books', 'common'])
  return (
    <section className="mb-6 last:mb-0">
      <AccountDropSection type={type ?? 'ASSET'} onMove={type && onMove ? onMove : undefined} className="-mx-1 px-1">
        <h4 className="mb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{title}</h4>
        {lines.length ? (
          lines.map((l) => {
            const account = l.name !== RETAINED_EARNINGS
            const note = l.starts ? (startingNote(l.starts) ?? undefined) : undefined
            const ask =
              note?.warn && onAskStarts ? (
                <button
                  type="button"
                  title={t('reports.askStarts')}
                  aria-label={t('reports.askStarts')}
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-md text-brand hover:bg-brand/10"
                  onClick={() => onAskStarts(l.name, [startingDatesList(l.starts ?? []), ...(note.reasons ?? [])].join('. '))}
                >
                  <Sparkles className="size-4" />
                </button>
              ) : null
            return (
              <ReportRow
                key={l.name}
                label={l.name}
                amount={l.amount}
                foreign={l.currency !== undefined && l.foreignAmount !== undefined ? { currency: l.currency, amount: l.foreignAmount } : undefined}
                byName={l.byName}
                note={note}
                errors={l.errors}
                onClick={account && onOpen ? () => onOpen(l) : undefined}
                drag={account && type && onMove ? dragProps(l.name, !!l.bank) : undefined}
                merge={
                  account && type && onMerge
                    ? { bank: !!l.bank, onMerge: (from) => onMerge(from, l.name, !!l.bank) }
                    : undefined
                }
                rename={account && onRename && canRenameAccount(l) ? (to) => onRename(l.name, to) : undefined}
                action={
                  account && type && onMove ? (
                    <>
                      {ask}
                      <AccountMoveMenu
                        account={l.name}
                        current={type}
                        bank={!!l.bank}
                        moved={moved?.has(l.name)}
                        onMove={onMove}
                      />
                    </>
                  ) : (
                    (ask ?? undefined)
                  )
                }
              />
            )
          })
        ) : (
          <p className="py-1.5 pl-3 text-sm text-muted-foreground">{empty ?? t('reports.emptyPeriod')}</p>
        )}
      </AccountDropSection>
      <ReportRow label={totalLabel} amount={total} strong />
    </section>
  )
}
