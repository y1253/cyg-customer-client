import { useTranslation } from 'react-i18next'
import { count, type AccessState, type TrialItem } from '@/api/billing'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { TONE, percent } from './usage-meter'

const TRIAL_ITEMS: TrialItem[] = ['transactions', 'texts', 'callMinutes']

/** The free trial's three allowances, each with its own small bar. */
export function TrialMeters({ trial, className }: { trial: NonNullable<AccessState['trial']>; className?: string }) {
  const { t } = useTranslation(['dashboard', 'common'])
  return (
    <div className={cn('grid gap-3 sm:grid-cols-3', className)}>
      {TRIAL_ITEMS.map((item) => {
        const { used, limit } = trial[item]
        const pct = percent(used, limit)
        const tone = used >= limit ? 'full' : pct >= 80 ? 'warn' : 'ok'
        return (
          <div key={item} className="flex flex-col gap-1.5">
            <span className={cn('text-xs font-medium', tone === 'full' ? 'text-red-700' : 'text-[#0B1C2C]')}>
              {t(`billing.usage.${item}`, { used: count(used), limit: count(limit) })}
            </span>
            <Progress value={pct} className={TONE[tone]} />
          </div>
        )
      })}
    </div>
  )
}
