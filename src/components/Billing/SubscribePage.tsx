import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { ActivePlan } from './ActivePlan'
import { Finishing } from './Finishing'
import { PlanOffer } from './PlanOffer'
import { SETTLED } from './subscribe-settled'

/**
 * `/dashboard/subscribe` (2026-11-25): the one page a LOCKED account sees (with My account),
 * and where a customer on the free trial subscribes before it runs out.
 * The plan from Stripe's price, Subscribe → the card form right here (Stripe's Payment
 * Element, 2026-11-30 — no Stripe-hosted page), a free-subscription promo code, and why it
 * is locked. A confirmed payment (or a bank's 3-D Secure redirect) lands on `?done=1`: the
 * page then waits for Stripe to open the plan and goes on to Bookkeeping.
 */
export function SubscribePage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const [params] = useSearchParams()
  const sub = useSubscription()

  if (params.get('done') === '1') return <Finishing />

  return (
    <>
      <PageHeader title={t('billing.page.title')} description={t('billing.page.description')} />
      {sub.isLoading ? (
        <div className="h-80 max-w-2xl animate-pulse rounded-2xl bg-white ring-1 ring-black/5" />
      ) : sub.data && SETTLED.includes(sub.data.access.reason) ? (
        <ActivePlan />
      ) : (
        <PlanOffer />
      )}
    </>
  )
}
