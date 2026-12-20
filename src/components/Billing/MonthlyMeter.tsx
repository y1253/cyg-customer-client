import { useTranslation } from 'react-i18next'
import { billingDate, count, type AccessState } from '@/api/billing'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { TONE, percent } from './usage-meter'

/** "12,340 of 30,000 transactions this month · resets Dec 1, 2026" with its bar. */
export function MonthlyMeter({ monthly, className }: { monthly: NonNullable<AccessState['monthly']>; className?: string }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const tone = monthly.reached ? 'full' : monthly.warn ? 'warn' : 'ok'
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-xs">
        <span className={cn('font-medium', monthly.reached ? 'text-red-700' : monthly.warn ? 'text-amber-800' : 'text-[#0B1C2C]')}>
          {t('billing.usage.monthly', { used: count(monthly.used), limit: count(monthly.limit) })}
        </span>
        <span className="text-muted-foreground">{t('billing.usage.resets', { date: billingDate(monthly.resetsAt) })}</span>
      </p>
      <Progress value={percent(monthly.used, monthly.limit)} className={TONE[tone]} />
    </div>
  )
}
