import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RotateCcw, Trash2 } from 'lucide-react'
import { type LedgerPageRow, type LedgerTransaction, type SplitEdit } from '@/api/bookkeeping'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCreateAccount } from '@/hooks/useCreateAccount'
import { useNames } from '@/hooks/useNames'
import { useDeleteSplit, useEditSplit, useSetMemo, useSetProduct } from '@/hooks/useSplits'
import { useEditAccrual } from '@/hooks/useAccruals'
import { useEditTransaction } from '@/hooks/useEditTransaction'
import { categoryChoice, choiceReady, NEW_CATEGORY, resolveChoice } from '@/lib/categoryChoice'
import { cn } from '@/lib/utils'
import i18n from '@/i18n'
import { CategoryField } from './CategoryField'

/**
 * step2 (2026-11-15): a split is edited right in its ledger row. Each cell
 * saves on its own (`PATCH transactions/:id/split`); the server refuses splits that add up
 * to more than the transaction, and the error shows under the cell.
 */

const errorText = (e: unknown) => (e instanceof Error ? e.message : i18n.t('ledger:cells.couldNotSave'))

function CellError({ error }: { error: unknown }) {
  if (!error) return null
  return <span className="mt-1 block text-[11px] leading-tight font-normal text-red-600">{errorText(error)}</span>
}

/** Two buttons under a cell: which way to save the change. Esc / ✕ cancels. */
function ScopeStrip({ children, onCancel }: { children: ReactNode; onCancel: () => void }) {
  const { t } = useTranslation(['ledger', 'common'])
  return (
    <span
      className="mt-1.5 flex flex-col gap-1 rounded-md bg-amber-50 p-1.5 text-[11px] font-normal text-amber-900 ring-1 ring-amber-600/20"
      onKeyDown={(e) => e.key === 'Escape' && onCancel()}
    >
      {children}
      <button type="button" onClick={onCancel} className="self-start text-muted-foreground hover:underline">
        {t('common:actions.cancel')}
      </button>
    </span>
  )
}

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

/** Money out: by an accrual's type (a $0.00 bill is still money out), else by the sign. */
const moneyOut = (t: LedgerTransaction) =>
  t.accrual ? t.accrual.type === 'BILL' || t.accrual.type === 'PURCHASE_ORDER' : t.amount < 0

function Sign({ out }: { out: boolean }) {
  return <span className={cn('text-xs', out ? 'text-red-600' : 'text-emerald-700')}>{out ? '−' : '+'}</span>
}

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

/**
 * The split's category, picked in place. Another category than the name's asks: for ALL
 * the name's rows (the transaction too), or only this split — under the sub-name
 * "<name> - <category>", still counted under the name.
 */
export function SplitCategoryCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditSplit()
  const create = useCreateAccount()
  const names = useNames()
  const [editing, setEditing] = useState(false)
  const [choice, setChoice] = useState(categoryChoice(t.offsetAccount))
  const owner = t.name ?? ''
  const ownCategory = names.data?.names.find((n) => !n.unclarified && n.name.toLowerCase() === owner.toLowerCase())?.category
  const close = () => {
    setEditing(false)
    setChoice(categoryChoice(t.offsetAccount))
  }
  const save = async (categoryScope?: SplitEdit['categoryScope']) => {
    const category = await resolveChoice(choice, create)
    if (!category) return
    edit.mutate({ id: t.id, values: { category, categoryScope } }, { onSuccess: close })
  }
  const picked = choiceReady(choice) && choice.category !== t.offsetAccount
  // The name's own category (or no name) needs no question.
  const plain = !owner || (!!ownCategory && choice.category === ownCategory)
  if (!editing) {
    return (
      <span className="flex flex-col items-start">
        <button
          type="button"
          onClick={() => setEditing(true)}
          title={tr('cells.changeSplitCategory')}
          className="inline-flex max-w-full truncate rounded-md bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand ring-brand/40 hover:bg-brand/15 hover:ring-1"
        >
          {t.offsetAccount}
        </button>
        <CellError error={edit.error ?? create.error} />
      </span>
    )
  }
  return (
    <span className="flex flex-col font-normal">
      <CategoryField value={choice} onChange={setChoice} />
      {picked ? (
        <ScopeStrip onCancel={close}>
          {plain ? (
            <Button type="button" size="xs" className="self-start" disabled={edit.isPending} onClick={() => void save()}>
              {tr('common:actions.save')}
            </Button>
          ) : (
            <>
              <span>{tr('cells.putItIn', { category: choice.category === NEW_CATEGORY ? choice.newName : choice.category })}</span>
              <span className="flex flex-col gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('ALL')}
                >
                  {tr('cells.allRowsToo', { name: owner })}
                </Button>
                <Button
                  type="button"
                  size="xs"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('SUB')}
                >
                  {tr('cells.onlyThisAs', {
                    sub: `${owner} - ${choice.category === NEW_CATEGORY ? choice.newName : choice.category}`,
                  })}
                </Button>
              </span>
            </>
          )}
        </ScopeStrip>
      ) : (
        <button type="button" onClick={close} className="mt-1 self-start text-[11px] text-muted-foreground hover:underline">
          {tr('common:actions.cancel')}
        </button>
      )}
      <CellError error={edit.error ?? create.error} />
    </span>
  )
}

/**
 * step12 (2026-11-19): a transaction's category, changed in place like a split's — the chip
 * opens the category dropdown right in the cell. A category other than its name's asks: every
 * row of the name (`ALWAYS`), or only this transaction (`ONCE`, a one-time exception — step12
 * 2026-11-23: under the sub-name "<name> - <category>").
 */
export function TransactionCategoryCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const edit = useEditTransaction()
  const create = useCreateAccount()
  const names = useNames()
  const [editing, setEditing] = useState(false)
  const [choice, setChoice] = useState(categoryChoice(t.offsetAccount))
  const owner = t.name ?? ''
  const ownCategory = names.data?.names.find((n) => !n.unclarified && n.name.toLowerCase() === owner.toLowerCase())?.category
  const close = () => {
    setEditing(false)
    setChoice(categoryChoice(t.offsetAccount))
  }
  const save = async (scope: 'ALWAYS' | 'ONCE') => {
    const category = await resolveChoice(choice, create)
    if (!category) return
    edit.mutate({ id: t.id, name: null, category, scope }, { onSuccess: close })
  }
  const picked = choiceReady(choice) && choice.category !== t.offsetAccount
  const shown = choice.category === NEW_CATEGORY ? choice.newName : choice.category
  // No name, or the name's own category: nothing to ask.
  const plain = !owner || (!!ownCategory && choice.category === ownCategory)
  if (!editing) {
    return (
      <span className="flex flex-col items-start">
        <button
          type="button"
          onClick={() => setEditing(true)}
          title={tr('table.changeCategory')}
          className="inline-flex max-w-full truncate rounded-md bg-brand/10 px-2 py-0.5 text-xs font-medium text-brand ring-brand/40 hover:bg-brand/15 hover:ring-1"
        >
          {t.offsetAccount}
        </button>
        <CellError error={edit.error ?? create.error} />
      </span>
    )
  }
  return (
    <span className="flex flex-col font-normal">
      <CategoryField value={choice} onChange={setChoice} />
      {picked ? (
        <ScopeStrip onCancel={close}>
          {plain ? (
            <Button type="button" size="xs" className="self-start" disabled={edit.isPending} onClick={() => void save('ALWAYS')}>
              {tr('common:actions.save')}
            </Button>
          ) : (
            <>
              <span>{tr('cells.putItIn', { category: shown })}</span>
              <span className="flex flex-col gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('ALWAYS')}
                >
                  {tr('cells.allRows', { name: owner })}
                </Button>
                <Button
                  type="button"
                  size="xs"
                  className="h-auto justify-start py-1 text-left whitespace-normal"
                  disabled={edit.isPending}
                  onClick={() => void save('ONCE')}
                >
                  {tr('cells.onlyThisTransactionAs', { sub: `${owner} - ${shown}` })}
                </Button>
              </span>
            </>
          )}
        </ScopeStrip>
      ) : (
        <button type="button" onClick={close} className="mt-1 self-start text-[11px] text-muted-foreground hover:underline">
          {tr('common:actions.cancel')}
        </button>
      )}
      <CellError error={edit.error ?? create.error} />
    </span>
  )
}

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

/**
 * step11 part 6 (2026-11-29): a transaction's description, typed over in place — its own text
 * (QuickBooks' memo), else the bank's. The bank's text never changes (rules match it); "Back to
 * the bank's text" removes the customer's own. Enter / leaving the field saves, Escape cancels.
 */
export function DescriptionCell({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const setMemo = useSetMemo()
  const shown = t.memo ?? t.description
  const [text, setText] = useState<string | null>(null)
  const commit = () => {
    if (text === null) return
    const value = text.trim()
    setText(null)
    if (value === shown.trim()) return
    setMemo.mutate({ id: t.id, memo: value })
  }
  return (
    <span className="flex w-full min-w-0 flex-col items-start gap-0.5">
      {text === null ? (
        <button
          type="button"
          onClick={() => setText(shown)}
          title={t.memo ? tr('cells.bankText', { text: t.description }) : tr('cells.descriptionTitle')}
          className={cn(
            'line-clamp-2 rounded px-0.5 text-left text-xs break-words [overflow-wrap:anywhere] hover:bg-slate-100 md:text-sm',
            t.memo && 'font-medium',
          )}
        >
          {shown}
        </button>
      ) : (
        <Input
          autoFocus
          value={text}
          maxLength={512}
          aria-label={tr('columns.description')}
          onChange={(e) => setText(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
            if (e.key === 'Escape') setText(null)
          }}
          className="h-7 px-1.5 text-xs"
        />
      )}
      {t.memo && text === null && (
        <button
          type="button"
          onClick={() => setMemo.mutate({ id: t.id, memo: '' })}
          disabled={setMemo.isPending}
          className="inline-flex items-center gap-1 px-0.5 text-[11px] text-muted-foreground hover:text-foreground"
        >
          <RotateCcw className="size-3" />
          {tr('cells.resetDescription')}
        </button>
      )}
      <CellError error={setMemo.error} />
    </span>
  )
}

/** Remove a split: what it took goes back to its transaction. */
export function DeleteSplitButton({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const remove = useDeleteSplit()
  return (
    <button
      type="button"
      onClick={() => remove.mutate(t.id)}
      disabled={remove.isPending}
      title={tr('cells.removeSplitTitle')}
      className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-red-600 opacity-0 ring-1 ring-red-600/30 transition-opacity group-hover:opacity-100 hover:bg-red-50 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
    >
      <Trash2 className="size-3.5" />
      {tr('common:actions.remove')}
    </button>
  )
}
