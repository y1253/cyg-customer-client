import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { Input } from '@/components/ui/input'
import { useEditSplit } from '@/hooks/splits/useEditSplit'
import { CellError } from './CellError'
import { Sign } from './Sign'
import { moneyOut } from './money'

/**
 * The split's amount (what it takes out of the bank amount), typed in place — a split rule's split too.
 * Saved on Enter or when the field is left; a refused amount goes back to the saved one.
 */
export function SplitAmountCell({ t, autoFocus }: { t: LedgerTransaction; autoFocus?: boolean }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditSplit()
  const saved = Math.abs(t.amount).toFixed(2)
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
          aria-label={tr('cells.splitAmount')}
          title={tr('cells.splitAmountTitle')}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') setText(saved)
          }}
          autoFocus={autoFocus}
          onFocus={(e) => e.target.select()}
          disabled={edit.isPending}
          className="h-7 w-24 px-1.5 text-right text-sm tabular-nums"
        />
      </span>
      <CellError error={edit.error} />
    </span>
  )
}
