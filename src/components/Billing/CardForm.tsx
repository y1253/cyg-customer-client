import { useMemo } from 'react'
import { loadStripe, type Appearance, type Stripe } from '@stripe/stripe-js'
import { Elements } from '@stripe/react-stripe-js'
import { useTranslation } from 'react-i18next'
import { useBillingConfig } from '@/hooks/useBillingConfig'
import { CardFormFields } from './CardFormFields'

/** One Stripe.js load per publishable key, for the life of the page. */
const stripeByKey = new Map<string, Promise<Stripe | null>>()

function stripeFor(key: string) {
  if (!stripeByKey.has(key)) stripeByKey.set(key, loadStripe(key))
  return stripeByKey.get(key)!
}

const APPEARANCE: Appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#169f96',
    colorText: '#0B1C2C',
    colorDanger: '#dc2626',
    fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    borderRadius: '10px',
    spacingUnit: '4px',
  },
}

const FONTS = [
  { cssSrc: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600&display=swap' },
]

/**
 * 2026-11-30: the card form on OUR pages — Stripe's Payment Element, drawn in Stripe's own
 * frame, so the card number goes straight to Stripe and never to us. `mode` PAYMENT confirms
 * the subscription's first invoice, SETUP saves a new card (Change card). 3-D Secure opens
 * as Stripe's pop-up on this page; `returnPath` is used only when a bank insists on a
 * full-page redirect.
 */
export function CardForm({
  clientSecret,
  mode,
  submitLabel,
  returnPath,
  onDone,
  onCancel,
}: {
  clientSecret: string
  mode: 'PAYMENT' | 'SETUP'
  submitLabel: string
  returnPath: string
  /** Confirmed; for SETUP, the saved card's id. */
  onDone: (paymentMethodId: string | null) => void | Promise<void>
  onCancel?: () => void
}) {
  const { t, i18n } = useTranslation(['dashboard', 'common'])
  const config = useBillingConfig()
  const key = config.data?.publishableKey ?? null
  const stripePromise = useMemo(() => (key ? stripeFor(key) : null), [key])

  if (config.isLoading) return <div className="h-48 animate-pulse rounded-xl bg-muted" />
  if (!stripePromise)
    return (
      <p role="alert" className="text-sm text-destructive">
        {t('billing.page.notSetUp')}
      </p>
    )
  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret,
        appearance: APPEARANCE,
        fonts: FONTS,
        locale: i18n.resolvedLanguage === 'fr' ? 'fr-CA' : 'en',
      }}
    >
      <CardFormFields mode={mode} submitLabel={submitLabel} returnPath={returnPath} onDone={onDone} onCancel={onCancel} />
    </Elements>
  )
}
