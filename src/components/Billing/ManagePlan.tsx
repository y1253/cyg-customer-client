import { type Subscription } from '@/api/billing'
import { CancelPlanButton } from './CancelPlanButton'
import { ChangeCardButton } from './ChangeCardButton'
import { ResumePlanButton } from './ResumePlanButton'

/** A Stripe subscription that is still running (PAST_DUE = Stripe retrying the card). */
const LIVE: Subscription['status'][] = ['ACTIVE', 'TRIALING', 'PAST_DUE']

/**
 * 2026-11-30: the plan is managed here, not on Stripe's Billing Portal — change the card,
 * cancel at the end of the paid cycle, or keep it after a cancel. Renders nothing for a
 * plan none of them apply to (trial, free promo, never subscribed).
 */
export function ManagePlan({ sub, size }: { sub: Subscription; size?: 'sm' }) {
  const live = LIVE.includes(sub.status)
  const canChangeCard = sub.hasStripeCustomer && (live || sub.status === 'UNPAID')
  return (
    <>
      {canChangeCard && <ChangeCardButton size={size} />}
      {live && !sub.cancelAtPeriodEnd && <CancelPlanButton sub={sub} size={size} />}
      {live && sub.cancelAtPeriodEnd && <ResumePlanButton size={size} />}
    </>
  )
}
