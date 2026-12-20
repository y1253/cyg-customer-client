import { useTranslation } from 'react-i18next'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'
import { currentLocale } from '@/i18n'

/**
 * A foreign-currency row: its currency, and under it the amount in the home currency at the
 * day's rate (a folded transaction converts its full amount at the same rate). A
 * revaluation row (`fx`) shows only its home-currency difference.
 */
export function FxNote({ t, amount }: { t: LedgerTransaction; amount: number }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  if (!t.currency) return null
  const rate = t.fxRate
  const home = t.kind === 'fx' ? (t.homeAmount ?? 0) : rate != null ? Math.round(amount * 100 * rate) / 100 : null
  return (
    <span className="mt-0.5 block text-[11px] leading-tight font-normal text-muted-foreground">
      {t.kind !== 'fx' && <span className="mr-1">{t.currency}</span>}
      {home === null ? (
        <span title={tr('table.noRateTitle')}>{tr('table.noRate')}</span>
      ) : (
        <span title={
            rate != null
              ? tr('table.rate', {
                  rate: rate.toLocaleString(currentLocale(), { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
                })
              : undefined
          }>
          = <span className={cn('font-medium', home < 0 ? 'text-red-600' : 'text-emerald-700')}>{money(home)}</span>
        </span>
      )}
    </span>
  )
}
