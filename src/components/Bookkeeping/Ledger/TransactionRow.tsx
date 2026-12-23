import type { ReactNode } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isRecordOnly } from '@/api/bookkeeping/accruals'
import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import type { CustomColumn, CustomColumnsData } from '@/api/customColumns'
import { Badge } from '@/components/ui/badge'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { CustomCell } from '../CustomCell'
import { AccrualAmountCell } from '../SplitCells/AccrualAmountCell'
import { AccrualDateCell } from '../SplitCells/AccrualDateCell'
import { DescriptionCell } from '../SplitCells/DescriptionCell'
import { ProductCell } from '../SplitCells/ProductCell'
import { TransactionCategoryCell } from '../SplitCells/TransactionCategoryCell'
import { SplitRuleButton } from '../SplitRuleButton'
import { AccountCell } from './AccountCell'
import { AccountStack } from './AccountStack'
import { AttachButton } from './AttachButton'
import { DateStack } from './DateStack'
import { FxNote } from './FxNote'
import { SplitButton } from './SplitButton'
import { Unclarified } from './Unclarified'
import { MD, customIdOf, edgeClass, isCustom } from './ledger-columns'

interface TransactionRowProps {
  t: LedgerPageRow
  /** Joined to its split rows below: no divider. */
  joined: boolean
  /** Its split rows on the pages loaded. */
  kids: number
  /** Its split rows are showing (not folded). */
  open: boolean
  /** A split rule's own ledger: its splits never fold. */
  isAgency: boolean
  /** The amount shown — the full bank amount while folded. */
  amount: number
  order: readonly string[]
  customById: Map<number, CustomColumn>
  answers: CustomColumnsData['answers'][number] | undefined
  splitPending: boolean
  onToggle: () => void
  onOpenStatement: () => void
  onAttach: () => void
  onSplit: (count: number) => void
  onEdit: () => void
  onEditAccrual: () => void
  /** step8 (2026-12-22, request #43): "Part 1 of 3" in an account's ledger. */
  partBadge?: ReactNode
  /** This account's own part, while its split's other parts show. */
  highlight?: boolean
}

/** A transaction, an opening balance or an exchange-rate row of the ledger (not a split — `SplitRow`). */
export function TransactionRow({
  t,
  joined,
  kids,
  open,
  isAgency,
  amount,
  order,
  customById,
  answers,
  splitPending,
  onToggle,
  onOpenStatement,
  onAttach,
  onSplit,
  onEdit,
  onEditAccrual,
  partBadge,
  highlight = false,
}: TransactionRowProps) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const splitChip = kids > 0 && (
    <button
      type="button"
      onClick={onToggle}
      disabled={isAgency}
      title={open ? tr('table.foldSplits') : tr('table.showSplits')}
      className="inline-flex w-fit shrink-0 items-center gap-0.5 rounded-md bg-slate-100 py-0.5 pr-1.5 pl-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-200"
    >
      {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
      {tr('table.splitRows', { count: kids })}
    </button>
  )
  const description = (
    <span className="line-clamp-2 text-xs break-words [overflow-wrap:anywhere] md:text-sm">
      {t.kind === 'opening' ? (
        <Badge variant="secondary">{t.description}</Badge>
      ) : t.kind === 'fx' ? (
        <span className="flex flex-col items-start gap-0.5">
          <Badge variant="secondary">{tr('table.fxBadge')}</Badge>
          <span className="text-muted-foreground">{t.description}</span>
        </span>
      ) : !t.kind ? (
        <DescriptionCell t={t} />
      ) : (
        t.description
      )}
    </span>
  )
  const extras = (
    <span className="flex max-w-full min-w-0 flex-wrap items-center gap-1.5">
      {t.statementId > 0 ? (
        <button
          type="button"
          onClick={onOpenStatement}
          className="max-w-full min-w-0 truncate rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground hover:bg-muted/70 hover:text-foreground hover:underline"
          title={tr('table.openStatement', { label: t.statementLabel })}
        >
          {t.statementLabel}
        </button>
      ) : (
        <span
          className="max-w-full min-w-0 truncate rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
          title={t.statementLabel}
        >
          {t.statementLabel}
        </span>
      )}
      {!t.kind && <AttachButton count={t.attachments?.length ?? 0} onClick={onAttach} />}
      {!t.kind && <SplitButton onClick={onSplit} disabled={splitPending} />}
      {!t.kind && <SplitRuleButton t={t} />}
    </span>
  )
  const edit = t.kind ? undefined : onEdit
  const cells: Record<string, ReactNode> = {
    date: (
      <TableCell key="date" className={cn('align-top', edgeClass(order, 'date'))}>
        {t.accrual && !t.kind ? <AccrualDateCell t={t} /> : <DateStack t={t} />}
      </TableCell>
    ),
    name: (
      <TableCell
        key="name"
        className={cn('align-top font-medium whitespace-normal text-[#0B1C2C]', edgeClass(order, 'name'))}
        title={t.name ?? undefined}
      >
        <span className="block truncate">
          {t.kind ? (
            (t.name ?? <span className="text-muted-foreground">—</span>)
          ) : (
            <button
              type="button"
              onClick={onEdit}
              title={tr('table.changeNameOrCategory')}
              className="max-w-full truncate rounded text-left hover:text-brand hover:underline"
            >
              {t.subName?.name ?? t.name ?? <Unclarified />}
            </button>
          )}
        </span>
        {t.accrual && !t.kind && (
          <button
            type="button"
            onClick={onEditAccrual}
            title={tr('accrual.editAction')}
            className="mt-0.5 flex max-w-full flex-wrap items-center gap-1 text-left"
          >
            <Badge variant="outline" className="border-brand/40 text-[11px] text-brand hover:bg-brand/10">
              {t.accrual.label ?? tr(`accrual.types.${t.accrual.type}`)}
              {t.accrual.docNumber && ` #${t.accrual.docNumber}`}
            </Badge>
            {t.accrual.dueDate && (
              <span className="text-[11px] font-normal text-muted-foreground">
                {tr('accrual.due', { date: t.accrual.dueDate })}
              </span>
            )}
          </button>
        )}
        {t.subName && !t.kind && (
          <span className="block truncate text-[11px] font-normal text-muted-foreground" title={tr('table.countedUnder')}>
            {tr('table.under', { name: t.name })}
          </span>
        )}
        {t.exception && (
          <span
            className="block truncate text-[11px] font-normal text-amber-700"
            title={tr('table.exceptionTitle', { name: t.exception.main })}
          >
            {tr('table.exceptionFrom', { name: t.exception.main })}
          </span>
        )}
        {/* Phone: the description, accounts and statement fold in under the name. */}
        <span className="mt-1 flex flex-col gap-1 font-normal md:hidden">
          {partBadge}
          {splitChip}
          {description}
          <AccountStack t={t} onEdit={edit} />
          {extras}
        </span>
      </TableCell>
    ),
    description: (
      <TableCell
        key="description"
        className={cn(MD, 'overflow-hidden align-top whitespace-normal text-[#0B1C2C]', edgeClass(order, 'description'))}
        title={t.description}
      >
        <span className="flex min-w-0 flex-col items-start gap-1">
          {partBadge}
          {splitChip}
          {description}
        </span>
      </TableCell>
    ),
    product: (
      <TableCell key="product" className={cn(MD, 'overflow-hidden align-top', edgeClass(order, 'product'))}>
        {!t.kind && <ProductCell t={t} />}
      </TableCell>
    ),
    amount: (
      <TableCell
        key="amount"
        className={cn(
          'pl-4 text-right align-top font-semibold tabular-nums',
          t.amount < 0 ? 'text-red-600' : 'text-emerald-700',
          edgeClass(order, 'amount'),
        )}
      >
        {t.accrual && !t.kind ? (
          <AccrualAmountCell t={t} />
        ) : t.kind === 'fx' ? (
          '—'
        ) : (
          money(amount)
        )}
        <FxNote t={t} amount={amount} />
      </TableCell>
    ),
    debit: (
      <TableCell key="debit" className={cn(MD, 'overflow-hidden align-top', edgeClass(order, 'debit'))}>
        {!t.kind && t.debitAccount === t.offsetAccount ? (
          <TransactionCategoryCell t={t} />
        ) : (
          <AccountCell name={t.debitAccount} offset={t.debitAccount === t.offsetAccount} onEdit={edit} />
        )}
      </TableCell>
    ),
    credit: (
      <TableCell key="credit" className={cn(MD, 'overflow-hidden align-top', edgeClass(order, 'credit'))}>
        {!t.kind && t.creditAccount === t.offsetAccount ? (
          <TransactionCategoryCell t={t} />
        ) : (
          <AccountCell name={t.creditAccount} offset={t.creditAccount === t.offsetAccount} onEdit={edit} />
        )}
      </TableCell>
    ),
    statement: (
      <TableCell key="statement" className={cn(MD, 'overflow-hidden align-top', edgeClass(order, 'statement'))}>
        {extras}
      </TableCell>
    ),
  }
  return (
    <TableRow
      key={t.key}
      className={cn(
        'group',
        (t.kind === 'opening' || t.kind === 'fx') && 'bg-muted/40',
        // step8 (2026-12-17): an estimate / purchase order counts in no total.
        isRecordOnly(t.accrual?.type) && 'opacity-70',
        highlight && 'bg-violet-50/60 hover:bg-violet-50',
        joined && 'border-b-0',
      )}
    >
      {order.map((id) => {
        if (!isCustom(id)) return cells[id]
        const col = customById.get(customIdOf(id))
        return (
          <TableCell key={id} className={cn(MD, 'overflow-hidden align-top', edgeClass(order, id))}>
            {col && !t.kind && (
              <CustomCell column={col} answer={answers?.[col.id]} transactionId={t.id} />
            )}
          </TableCell>
        )
      })}
    </TableRow>
  )
}
