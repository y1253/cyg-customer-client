import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { Input } from '@/components/ui/input'
import { useEditSplit } from '@/hooks/splits/useEditSplit'
import { useSetProduct } from '@/hooks/splits/useSetProduct'
import { CellError } from './CellError'

/** The Product column, typed in place: a split's receipt line, or a whole transaction's. */
export function ProductCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const editSplit = useEditSplit()
  const setProduct = useSetProduct()
  const saved = t.itemName ?? ''
  const [text, setText] = useState(saved)
  const [shown, setShown] = useState(saved)
  if (saved !== shown) {
    setShown(saved)
    setText(saved)
  }
  const commit = () => {
    const value = text.trim()
    if (value === saved) return
    if (t.kind === 'split') editSplit.mutate({ id: t.id, values: { itemName: value } }, { onError: () => setText(saved) })
    else setProduct.mutate({ id: t.id, itemName: value }, { onError: () => setText(saved) })
  }
  return (
    <span className="flex flex-col">
      <Input
        value={text}
        maxLength={191}
        placeholder="—"
        aria-label={tr('columns.product')}
        title={tr('cells.productTitle')}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          if (e.key === 'Escape') setText(saved)
        }}
        className="h-7 border-transparent bg-transparent px-1.5 text-xs shadow-none hover:border-input focus-visible:border-ring"
      />
      <CellError error={editSplit.error ?? setProduct.error} />
    </span>
  )
}
