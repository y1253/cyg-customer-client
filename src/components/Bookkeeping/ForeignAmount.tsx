import { useTranslation } from 'react-i18next'
import { money } from '@/lib/money'

/** The amount before conversion, small under the converted one — e.g. "USD 1,234.56". */
export function ForeignAmount({ currency, amount }: { currency?: string; amount?: number }) {
  const { t } = useTranslation(['books', 'common'])
  if (!currency || amount === undefined) return null
  return (
    <span className="mt-0.5 block text-[11px] leading-tight font-normal text-muted-foreground" title={t('currency.before')}>
      <span className="mr-1">{currency}</span>
      {money(amount)}
    </span>
  )
}
