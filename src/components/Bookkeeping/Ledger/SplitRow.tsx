import { type ReactNode } from 'react'
import { CornerDownRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { TableCell, TableRow } from '@/components/ui/table'
import type { CustomColumn, CustomColumnsData } from '@/api/customColumns'
import { cn } from '@/lib/utils'
import { CustomCell } from '../CustomCell'
import { DeleteSplitButton } from '../SplitCells/DeleteSplitButton'
import { ProductCell } from '../SplitCells/ProductCell'
import { SplitAmountCell } from '../SplitCells/SplitAmountCell'
import { SplitCategoryCell } from '../SplitCells/SplitCategoryCell'
import { AccountCell } from './AccountCell'
import { AttachButton } from './AttachButton'
import { DateStack } from './DateStack'
import { FxNote } from './FxNote'
import { SplitButton } from './SplitButton'
import { Unclarified } from './Unclarified'
import { MD, customIdOf, edgeClass, isCustom } from './ledger-columns'

/**
 * A part split off the transaction above — by hand, or by a split rule ("from GST", step9 part 4): indented
 * under it. step2 (2026-11-15): edited right here — amount, name, category and product each in their own cell
 * (`SplitCells`); Split adds one more $0.00 copy of it, Remove takes it out.
 */
export function SplitRow({
  t,
  focus,
  joined,
  order,
  customById,
  answers,
  onSplit,
  onAttach,
  onEditName,
  partBadge,
  highlight = false,
}: {
  t: LedgerTransaction
  /** Just made by Split: its amount field takes the focus. */
  focus: boolean
  joined: boolean
  order: readonly string[]
  customById: Map<number, CustomColumn>
  /** step9 (2026-11-19): this split's own answers in the custom columns. */
  answers: CustomColumnsData['answers'][number] | undefined
  onSplit: (count: number) => void
  /** step12 (2026-11-19): a split has its own paperclip. */
  onAttach: () => void
  /** step12 (2026-11-20): its name opens the same window as a transaction's (`NameRuleDialog`). */
  onEditName: () => void
  /** step8 (2026-12-22, request #43): "Part 2 of 3" in an account's ledger. */
  partBadge?: ReactNode
  /** This account's own part, while its split's other parts show. */
  highlight?: boolean
}) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  // step9 (2026-11-17): a split of a split sits further in, under the split it was cut from.
  const indent = { paddingLeft: `${0.5 + (t.depth ?? 0)}rem` }
  const item = (
    <span className="flex min-w-0 items-center gap-1.5">
      {partBadge}
      {t.splitRule ? (
        <span
          className="shrink-0 rounded-md bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-amber-600/20"
          title={tr('table.madeByRule', { name: t.splitRule.name })}
        >
          {tr('table.fromRule', { name: t.splitRule.name })}
        </span>
      ) : (
        <span className="shrink-0 rounded-md bg-brand/10 px-1.5 py-0.5 text-[11px] font-medium text-brand">{tr('table.splitBadge')}</span>
      )}
      <span className="truncate text-xs text-muted-foreground">{t.description}</span>
    </span>
  )
  const actions = (
    <span className="flex flex-wrap items-center gap-1.5">
      <AttachButton count={t.attachments?.length ?? 0} onClick={onAttach} />
      <SplitButton onClick={onSplit} ofSplit />
      <DeleteSplitButton t={t} />
    </span>
  )
  const category = <SplitCategoryCell t={t} />
  const cells: Record<string, ReactNode> = {
    date: (
      <TableCell key="date" className={cn('py-1.5 align-top text-xs text-muted-foreground', edgeClass(order, 'date'))}>
        <DateStack t={t} />
      </TableCell>
    ),
    name: (
      <TableCell
        key="name"
        className={cn('py-1.5 align-top text-sm font-medium whitespace-normal text-[#0B1C2C]', edgeClass(order, 'name'))}
        title={t.subName?.name ?? t.name ?? undefined}
      >
        <span className="block min-w-0" style={(t.depth ?? 0) > 0 ? indent : undefined}>
          <button
            type="button"
            onClick={onEditName}
            title={tr('table.changeSplitName')}
            className="max-w-full truncate rounded text-left hover:text-brand hover:underline"
          >
            {t.subName?.name ?? t.name ?? <Unclarified />}
          </button>
          {t.subName && (
            <span className="block truncate text-[11px] font-normal text-muted-foreground" title={tr('table.countedUnder')}>
              {tr('table.under', { name: t.name })}
            </span>
          )}
        </span>
        <span className="mt-1 flex flex-col gap-1 font-normal md:hidden">
          {item}
          <ProductCell t={t} />
          {category}
          {actions}
        </span>
      </TableCell>
    ),
    description: (
      <TableCell key="description" className={cn(MD, 'overflow-hidden py-1.5 align-top', edgeClass(order, 'description'))} title={t.description}>
        <span className="flex min-w-0 items-center gap-1.5" style={indent}>
          <CornerDownRight className="size-3.5 shrink-0 text-brand/60" />
          {item}
        </span>
      </TableCell>
    ),
    product: (
      <TableCell key="product" className={cn(MD, 'overflow-hidden py-1.5 align-top', edgeClass(order, 'product'))}>
        <ProductCell t={t} />
      </TableCell>
    ),
    amount: (
      <TableCell key="amount" className={cn('py-1.5 pl-4 text-right align-top text-sm font-semibold tabular-nums', edgeClass(order, 'amount'))}>
        <SplitAmountCell t={t} autoFocus={focus} />
        <FxNote t={t} amount={t.amount} />
      </TableCell>
    ),
    debit: (
      <TableCell key="debit" className={cn(MD, 'overflow-hidden py-1.5 align-top', edgeClass(order, 'debit'))}>
        {t.debitAccount === t.offsetAccount ? category : <AccountCell name={t.debitAccount} offset={false} />}
      </TableCell>
    ),
    credit: (
      <TableCell key="credit" className={cn(MD, 'overflow-hidden py-1.5 align-top', edgeClass(order, 'credit'))}>
        {t.creditAccount === t.offsetAccount ? category : <AccountCell name={t.creditAccount} offset={false} />}
      </TableCell>
    ),
    statement: (
      <TableCell key="statement" className={cn(MD, 'py-1.5 align-top', edgeClass(order, 'statement'))}>
        {actions}
      </TableCell>
    ),
  }
  return (
    <TableRow
      className={cn(
        'group',
        highlight ? 'bg-violet-50/60 hover:bg-violet-50' : 'bg-brand/[0.03] hover:bg-brand/[0.06]',
        joined && 'border-b-0',
      )}
    >
      {order.map((id) => {
        if (!isCustom(id)) return cells[id] ?? <TableCell key={id} className={cn(MD, 'py-1.5', edgeClass(order, id))} />
        const col = customById.get(customIdOf(id))
        return (
          <TableCell key={id} className={cn(MD, 'overflow-hidden py-1.5 align-top', edgeClass(order, id))}>
            {col && <CustomCell column={col} answer={answers?.[col.id]} transactionId={t.id} />}
          </TableCell>
        )
      })}
    </TableRow>
  )
}
