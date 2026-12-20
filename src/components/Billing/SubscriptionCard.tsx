import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { ManagePlan } from './ManagePlan'
import { MonthlyMeter } from './MonthlyMeter'
import { TrialMeters } from './TrialMeters'
import { BillingHistory } from './BillingHistory'
import { PlanSummary } from './PlanSummary'

/**
 * Account page (2026-11-25, replaced the saved cards): the plan's status, the next billing
 * date, the card, the trial's allowances or this month's transactions, Change card /
 * Cancel / Keep my plan (`ManagePlan`, 2026-11-30 — all on this page) and every payment —
 * failed ones with Stripe's reason.
 */
export function SubscriptionCard() {
  const { t } = useTranslation(['dashboard', 'common'])
  const sub = useSubscription()
  const data = sub.data

  return (
    <Card className="mt-6 max-w-2xl rounded-2xl border-0 py-8 shadow-sm ring-1 ring-black/5">
      <CardHeader className="px-8">
        <CardTitle className="text-lg font-bold text-[#0B1C2C]">{t('billing.card.title')}</CardTitle>
        <CardDescription>{t('billing.card.description')}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5 px-8">
        {sub.isLoading ? (
          <div className="h-24 animate-pulse rounded-xl bg-muted" />
        ) : sub.error || !data ? (
          <p role="alert" className="text-sm text-destructive">
            {sub.error?.message}
          </p>
        ) : (
          <>
            <PlanSummary data={data} />

            <div className="flex flex-wrap gap-2">
              <ManagePlan sub={data} />
              {data.access.reason !== 'PAID' && data.access.reason !== 'PAST_DUE' && data.access.reason !== 'FREE' && (
                <Button
                  className="bg-brand text-white hover:bg-brand/85"
                  render={<Link to="/dashboard/subscribe" />}
                  nativeButton={false}
                >
                  {t('billing.subscribe')}
                </Button>
              )}
            </div>

            {data.access.trial && (
              <div className="grid gap-2">
                <p className="text-xs text-muted-foreground">{t('billing.card.trialHint')}</p>
                <TrialMeters trial={data.access.trial} />
              </div>
            )}
            {data.access.monthly && <MonthlyMeter monthly={data.access.monthly} />}

            <BillingHistory transactions={data.transactions} />
          </>
        )}
      </CardContent>
    </Card>
  )
}
