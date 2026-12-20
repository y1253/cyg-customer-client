import { useTranslation } from 'react-i18next'
import type { AccountBalance, AccountType } from '@/api/bookkeeping/reports'
import { TableCell, TableRow } from '@/components/ui/table'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { startingNote } from '@/lib/starting-dates'
import { AccountCurrency } from './AccountCurrency'
import { ForeignAmount } from './ForeignAmount'
import { AccountMoveMenu } from './AccountMoveMenu'
import { dragProps, useAccountDrop } from './account-move'
import { InlineRename } from './InlineRename'
import { AccountNote } from './ReportParts/AccountNote'

export function ChartAccountRow({
  account: a,
  moved,
  onOpen,
  onMove,
  onMerge,
  onRename,
}: {
  account: AccountBalance
  moved: boolean
  onOpen: (name: string) => void
  onMove: (account: string, type: AccountType | null) => void
  /** step8: another account was dropped on this row — merge it into this one. */
  onMerge: (from: string) => void
  /** step2: rename it in place (the pencil beside its name). */
  onRename?: (to: string) => Promise<unknown>
}) {
  const { t } = useTranslation(['books', 'common'])
  const active = a.count > 0
  const drop = useAccountDrop(a.name, a.bank, onMerge)
  // step9 (2026-11-15): like the balance sheet — where its books start and every statement
  // error, under the name (the separate Starting balance column is gone).
  const note = a.bank && a.starts?.length ? startingNote(a.starts) : null
  return (
    <TableRow
      {...dragProps(a.name, a.bank)}
      {...drop.props}
      onClick={active ? () => onOpen(a.name) : undefined}
      className={cn(
        'group cursor-grab active:cursor-grabbing',
        !active && 'text-muted-foreground hover:bg-transparent',
        drop.over && 'bg-brand/10 outline-2 outline-brand/40',
      )}
    >
      <TableCell className="pl-8 whitespace-normal">
        <span className="flex items-center gap-2">
          {onRename ? (
            <InlineRename value={a.name} onSave={onRename} label={t('statements.renameAccount', { name: a.name })}>
              <span className={cn(active && 'font-medium text-[#0B1C2C]')}>{a.name}</span>
            </InlineRename>
          ) : (
            <span className={cn(active && 'font-medium text-[#0B1C2C]')}>{a.name}</span>
          )}
          {a.bank && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
              {a.type === 'LIABILITY' ? t('statements.card') : t('chart.bank')}
            </span>
          )}
          {a.bank && <AccountCurrency account={a.name} currency={a.currency} />}
          {moved && <span className="rounded-md bg-brand/10 px-1.5 py-0.5 text-[11px] font-medium text-brand">{t('chart.moved')}</span>}
          <AccountMoveMenu account={a.name} current={a.type} bank={a.bank} moved={moved} onMove={onMove} />
        </span>
        {(note || !!a.errors?.length) && (
          <span className="flex min-w-0 flex-col">
            <AccountNote note={note} errors={a.errors} />
          </span>
        )}
      </TableCell>
      <TableCell className="text-right align-top tabular-nums">{a.count || '—'}</TableCell>
      <TableCell className={cn('pr-5 text-right align-top tabular-nums', active && 'font-semibold', a.balance < 0 && 'text-red-600')}>
        {active ? money(a.balance) : '—'}
        {active && <ForeignAmount currency={a.currency} amount={a.foreignBalance} />}
      </TableCell>
    </TableRow>
  )
}
