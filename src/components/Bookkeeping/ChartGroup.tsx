import { useTranslation } from 'react-i18next'
import type { AccountBalance, AccountType } from '@/api/bookkeeping/reports'
import { TableBody, TableCell, TableRow } from '@/components/ui/table'
import { canRenameAccount } from '@/lib/account-names'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { sectionLabel, useDropTarget } from './account-move'
import { ChartAccountRow } from './ChartAccountRow'

/** One section: its header row and accounts — and the place an account is dropped. */
export function ChartGroup({
  type,
  accounts,
  moved,
  onOpen,
  onMove,
  onMerge,
  onRename,
}: {
  type: AccountType
  accounts: AccountBalance[]
  moved: ReadonlySet<string>
  onOpen: (name: string) => void
  onMove: (account: string, type: AccountType | null) => void
  onMerge: (from: string, into: string, bank: boolean) => void
  onRename: (from: string, to: string) => Promise<unknown>
}) {
  const { t } = useTranslation(['books', 'common'])
  const drop = useDropTarget(type, onMove)
  const total = accounts.reduce((c, a) => c + Math.round(a.balance * 100), 0) / 100
  return (
    <TableBody {...drop.props} className={cn(drop.over && 'bg-brand/5 outline-2 outline-brand/30')}>
      <TableRow className="bg-muted/20 hover:bg-muted/20">
        <TableCell className="pl-5 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {sectionLabel(type)}
        </TableCell>
        <TableCell />
        <TableCell className="pr-5 text-right text-xs font-semibold text-muted-foreground tabular-nums">
          {accounts.length ? money(total) : ''}
        </TableCell>
      </TableRow>
      {!accounts.length && (
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={3} className="pl-8 text-xs text-muted-foreground">
            {t(`chart.dropHere.${type}`)}
          </TableCell>
        </TableRow>
      )}
      {accounts.map((a) => (
        <ChartAccountRow
          key={`${type}:${a.name}`}
          account={a}
          moved={moved.has(a.name)}
          onOpen={onOpen}
          onMove={onMove}
          onMerge={(from) => onMerge(from, a.name, a.bank)}
          onRename={canRenameAccount(a) ? (to) => onRename(a.name, to) : undefined}
        />
      ))}
    </TableBody>
  )
}
