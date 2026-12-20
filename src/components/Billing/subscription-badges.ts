export const BADGE_TONE = {
  ok: 'bg-emerald-100 text-emerald-800',
  warn: 'bg-amber-100 text-amber-800',
  bad: 'bg-red-100 text-red-700',
  muted: 'bg-muted text-muted-foreground',
} as const

/** "Visa •••• 4242" — Stripe gives only the brand and the last 4. */
export const cardName = (brand: string, last4: string) => `${brand.charAt(0).toUpperCase()}${brand.slice(1)} •••• ${last4}`
