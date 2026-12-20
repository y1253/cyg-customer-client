import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { fmtDate } from './ledger-columns'

/** step8 (user's rule): the POSTING date is the date; the pending one, when different, under it. */
export function DateStack({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const pending = fmtDate(t.pendingDate)
  const posting = fmtDate(t.postingDate)
  return (
    <span className="flex flex-col whitespace-normal text-muted-foreground">
      <span>{posting || pending}</span>
      {pending && posting && posting !== pending && (
        <span className="text-[11px] leading-tight text-muted-foreground/70" title={tr('table.pendingTitle')}>
          {tr('table.pending', { date: pending })}
        </span>
      )}
    </span>
  )
}
