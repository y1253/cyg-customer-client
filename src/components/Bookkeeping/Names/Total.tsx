import { useTranslation } from 'react-i18next'
import { money } from '@/lib/money'
import { cn } from '@/lib/utils'

/** What a name's rows add up to, red when money went out — as the ledger colours amounts. */
export function Total({ total }: { total: number }) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <span
      className={cn('text-xs font-medium tabular-nums', total < 0 ? 'text-red-600' : 'text-emerald-700')}
      title={t('totalTitle')}
    >
      · {money(total)}
    </span>
  )
}
