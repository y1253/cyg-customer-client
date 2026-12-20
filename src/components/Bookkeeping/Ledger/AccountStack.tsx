import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { AccountCell } from './AccountCell'

/** Debit over credit in one cell, for screens too narrow for a column each. */
export function AccountStack({ t, onEdit }: { t: LedgerTransaction; onEdit?: () => void }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const line = (label: string, name: string) => (
    <span className="flex max-w-full min-w-0 items-center gap-1.5">
      <span className="w-5 shrink-0 text-[10px] font-semibold text-muted-foreground uppercase">{label}</span>
      <AccountCell name={name} offset={name === t.offsetAccount} onEdit={onEdit} />
    </span>
  )
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      {line(tr('table.dr'), t.debitAccount)}
      {line(tr('table.cr'), t.creditAccount)}
    </span>
  )
}
