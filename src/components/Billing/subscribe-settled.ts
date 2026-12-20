import type { AccessReason } from '@/api/billing'

/** A plan that needs no Subscribe: paid (or Stripe retrying) or a free promo. The trial still gets the offer. */
export const SETTLED: AccessReason[] = ['PAID', 'PAST_DUE', 'FREE']
