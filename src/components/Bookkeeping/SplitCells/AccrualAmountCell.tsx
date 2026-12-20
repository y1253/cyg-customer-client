import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import { Input } from '@/components/ui/input'
import { useEditAccrual } from '@/hooks/accruals/useEditAccrual'
import { CellError } from './CellError'
import { Sign } from './Sign'
import { moneyOut } from './money'

/**
 * step8 (2026-12-18, request #28): an accrual's own total, typed on its ledger row — it is not
 * tied to a bank statement, so it can change any time. Its lines may not add up to more than it.
 */
export function AccrualAmountCell({ t }: { t: LedgerPageRow }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditAccrual()
  const saved = Math.abs(t.fullAmount ?? t.amount).toFixed(2)
  const [text, setText] = useState(saved)
  const [shown, setShown] = useState(saved)
  if (saved !== shown) {
    setShown(saved)
    setText(saved)
  }
  const commit = () => {
    const value = Number(text.replace(',', '.'))
    if (!Number.isFinite(value) || value < 0) {
      setText(saved)
      return
    }
    if (value.toFixed(2) === saved) return
    edit.mutate({ id: t.id, values: { amount: Math.round(value * 100) / 100 } }, { onError: () => setText(saved) })
  }
  return (
    <span className="flex flex-col items-end">
      <span className="flex items-center gap-1">
        <Sign out={moneyOut(t)} />
        <Input
          value={text}
          inputMode="decimal"
          aria-label={tr('accrual.amount')}
          title={tr('accrual.amountTitle')}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') setText(saved)
          }}
          onFocus={(e) => e.target.select()}
          disabled={edit.isPending}
          className="h-7 w-24 px-1.5 text-right text-sm font-semibold tabular-nums"
        />
      </span>
      <CellError error={edit.error} />
    </span>
  )
}
