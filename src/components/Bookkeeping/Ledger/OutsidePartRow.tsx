import type { ReactNode } from 'react'
import { CornerDownRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { DateStack } from './DateStack'
import { Unclarified } from './Unclarified'
import { MD, edgeClass } from './ledger-columns'

/**
 * step8 (2026-12-22, request #43): another part of a split shown in an account's ledger for
 * reference — posted to another account, so it is read-only, muted and never in the total.
 */
export function OutsidePartRow({
  t,
  joined,
  order,
  partBadge,
}: {
  t: LedgerPageRow
  joined: boolean
  order: readonly string[]
  partBadge?: ReactNode
}) {
  const { t: tr } = useTranslation('ledger')
  const muted = 'py-1.5 align-top text-xs text-muted-foreground italic'
  const indent = { paddingLeft: `${0.5 + (t.kind === 'split' ? 1 + (t.depth ?? 0) : 0)}rem` }
  const hint = (
    <span
      className="w-fit rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap not-italic text-muted-foreground"
      title={tr('table.otherAccountTitle', { account: t.offsetAccount })}
    >
      {tr('table.otherAccount')}
    </span>
  )
  const cells: Record<string, ReactNode> = {
    date: (
      <TableCell key="date" className={cn(muted, edgeClass(order, 'date'))}>
        <DateStack t={t} />
      </TableCell>
    ),
    name: (
      <TableCell key="name" className={cn(muted, 'whitespace-normal', edgeClass(order, 'name'))}>
        <span className="block truncate" style={indent}>
          {t.subName?.name ?? t.name ?? <Unclarified />}
        </span>
        <span className="mt-1 flex flex-col gap-1 md:hidden" style={indent}>
          {partBadge}
          {hint}
          <span className="truncate">{t.offsetAccount}</span>
        </span>
      </TableCell>
    ),
    description: (
      <TableCell key="description" className={cn(MD, muted, 'overflow-hidden', edgeClass(order, 'description'))} title={t.description}>
        <span className="flex min-w-0 flex-col items-start gap-1" style={indent}>
          <span className="flex min-w-0 flex-wrap items-center gap-1.5">
            {t.kind === 'split' && <CornerDownRight className="size-3.5 shrink-0 text-muted-foreground/60" />}
            {partBadge}
            {hint}
          </span>
          <span className="truncate">{t.memo ?? t.description}</span>
        </span>
      </TableCell>
    ),
    product: <TableCell key="product" className={cn(MD, muted, 'overflow-hidden', edgeClass(order, 'product'))}>{t.itemName}</TableCell>,
    amount: (
      <TableCell key="amount" className={cn(muted, 'pl-4 text-right tabular-nums', edgeClass(order, 'amount'))}>
        {money(t.amount)}
      </TableCell>
    ),
    debit: (
      <TableCell key="debit" className={cn(MD, muted, 'overflow-hidden truncate', edgeClass(order, 'debit'))} title={t.debitAccount}>
        {t.debitAccount}
      </TableCell>
    ),
    credit: (
      <TableCell key="credit" className={cn(MD, muted, 'overflow-hidden truncate', edgeClass(order, 'credit'))} title={t.creditAccount}>
        {t.creditAccount}
      </TableCell>
    ),
    statement: (
      <TableCell key="statement" className={cn(MD, muted, 'overflow-hidden truncate', edgeClass(order, 'statement'))}>
        {t.statementLabel}
      </TableCell>
    ),
  }
  return (
    <TableRow className={cn('bg-muted/30 hover:bg-muted/40', joined && 'border-b-0')}>
      {order.map((id) => cells[id] ?? <TableCell key={id} className={cn(MD, 'py-1.5', edgeClass(order, id))} />)}
    </TableRow>
  )
}
