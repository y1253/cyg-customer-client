import { useTranslation } from 'react-i18next'
import { TableCell, TableFooter, TableRow } from '@/components/ui/table'
import { currentLocale } from '@/i18n'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { MD, PHONE, edgeClass } from './ledger-columns'

interface LedgerFooterProps {
  order: readonly string[]
  /** The net change of every row the query keeps (loaded or not). */
  net: number
  /** The same in the home currency, when foreign statements are in it. */
  homeNet: number | null
  txCount: number
  allTx: number
  splitCount: number
}

/** The ledger's totals row: the transaction count and the net change, under their columns. */
export function LedgerFooter({ order, net, homeNet, txCount, allTx, splitCount }: LedgerFooterProps) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  return (
    <TableFooter className="bg-muted/40">
      <TableRow className="hover:bg-transparent">
        {(() => {
          // The count sits in the first phone column that is not the amount; "net change"
          // right after the amount (when that column is there).
          const countAt = order.find((id) => id !== 'amount' && id in PHONE)
          const afterAmount = order[order.indexOf('amount') + 1]
          return order.map((id) => {
            const base = cn(id in PHONE ? '' : MD, edgeClass(order, id))
            if (id === 'amount') {
              return (
                <TableCell
                  key={id}
                  className={cn(base, 'pl-4 text-right font-bold tabular-nums', net < 0 ? 'text-red-600' : 'text-emerald-700')}
                  title={tr('table.netChangeTitle')}
                >
                  {money(net)}
                  {homeNet !== null && (
                    <span className="block text-[11px] font-medium text-muted-foreground" title={tr('table.homeCurrency')}>
                      = {money(homeNet)}
                    </span>
                  )}
                </TableCell>
              )
            }
            if (id === countAt) {
              return (
                <TableCell key={id} className={cn(base, 'font-medium whitespace-normal')}>
                  {txCount !== allTx
                    ? tr('table.txCountOf', {
                        count: txCount,
                        n: txCount.toLocaleString(currentLocale()),
                        all: allTx.toLocaleString(currentLocale()),
                      })
                    : tr('table.txCount', { count: txCount, n: txCount.toLocaleString(currentLocale()) })}
                  {splitCount > 0 && (
                    <span className="font-normal text-muted-foreground">
                      {' '}
                      {tr('table.splitCount', { count: splitCount, n: splitCount.toLocaleString(currentLocale()) })}
                    </span>
                  )}
                </TableCell>
              )
            }
            return (
              <TableCell key={id} className={cn(base, 'text-sm text-muted-foreground')}>
                {id === afterAmount && id !== countAt ? tr('table.netChange') : null}
              </TableCell>
            )
          })
        })()}
      </TableRow>
    </TableFooter>
  )
}
