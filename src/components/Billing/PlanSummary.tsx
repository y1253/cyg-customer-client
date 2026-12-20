import { CreditCard } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { billingDate } from '@/api/billing'
import { Badge } from '@/components/ui/badge'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { planPrice, planStatus } from '@/lib/billing'
import { cn } from '@/lib/utils'
import { BADGE_TONE, cardName } from './subscription-badges'

export function PlanSummary({ data }: { data: NonNullable<ReturnType<typeof useSubscription>['data']> }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const status = planStatus(data)
  const price = planPrice(data.price)
  const paid = data.access.reason === 'PAID' || data.access.reason === 'PAST_DUE'
  // Cancelled: open until the end of the cycle already paid for, then it locks.
  const ending = data.cancelAtPeriodEnd || data.status === 'CANCELED'
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted/50 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={cn('rounded-md', BADGE_TONE[status.tone])}>{status.label}</Badge>
        {price && paid && <span className="text-sm font-semibold text-[#0B1C2C]">{price}</span>}
      </div>
      {paid && data.currentPeriodEnd && (
        <p className="text-sm text-muted-foreground">
          {ending
            ? t('billing.card.cancels', { date: billingDate(data.currentPeriodEnd) })
            : t('billing.card.renews', { date: billingDate(data.currentPeriodEnd) })}
        </p>
      )}
      {data.card && (
        <p className="flex items-center gap-2 text-sm text-[#0B1C2C]">
          <CreditCard className="size-4 text-muted-foreground" />
          {cardName(data.card.brand, data.card.last4)}
        </p>
      )}
      {data.access.reason === 'PAST_DUE' && data.lastFailureMessage && (
        <p className="text-sm text-red-700">{data.lastFailureMessage}</p>
      )}
    </div>
  )
}
