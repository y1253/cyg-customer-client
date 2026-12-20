import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { Input } from '@/components/ui/input'
import { useEditAccrual } from '@/hooks/accruals/useEditAccrual'
import { CellError } from './CellError'

/** step8 (2026-12-18, request #28): an accrual's date, changed in place (it moves month with its lines). */
export function AccrualDateCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditAccrual()
  const saved = t.postingDate ?? ''
  return (
    <span className="flex flex-col">
      <Input
        type="date"
        value={saved}
        aria-label={tr('accrual.date')}
        onChange={(e) => {
          const date = e.target.value
          if (date && date !== saved) edit.mutate({ id: t.id, values: { date } })
        }}
        disabled={edit.isPending}
        className="h-7 w-full min-w-0 px-1 text-xs"
      />
      <CellError error={edit.error} />
    </span>
  )
}
