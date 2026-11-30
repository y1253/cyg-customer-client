import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { loadStripe, type Appearance, type Stripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Loader2, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useBillingConfig } from '@/hooks/useBillingConfig'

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
      <Form mode={mode} submitLabel={submitLabel} returnPath={returnPath} onDone={onDone} onCancel={onCancel} />
    </Elements>
  )
}

function Form({
  mode,
  submitLabel,
  returnPath,
  onDone,
  onCancel,
}: {
  mode: 'PAYMENT' | 'SETUP'
  submitLabel: string
  returnPath: string
  onDone: (paymentMethodId: string | null) => void | Promise<void>
  onCancel?: () => void
}) {
  const { t } = useTranslation(['dashboard', 'common'])
  const stripe = useStripe()
  const elements = useElements()
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!stripe || !elements || busy) return
    setBusy(true)
    setError(null)
    const return_url = `${window.location.origin}${returnPath}`
    try {
      if (mode === 'PAYMENT') {
        const r = await stripe.confirmPayment({ elements, redirect: 'if_required', confirmParams: { return_url } })
        if (r.error) throw new Error(r.error.message ?? t('billing.form.failed'))
        await onDone(null)
      } else {
        const r = await stripe.confirmSetup({ elements, redirect: 'if_required', confirmParams: { return_url } })
        if (r.error) throw new Error(r.error.message ?? t('billing.form.failed'))
        const pm = r.setupIntent.payment_method
        await onDone(typeof pm === 'string' ? pm : (pm?.id ?? null))
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('billing.form.failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <PaymentElement onReady={() => setReady(true)} options={{ layout: 'tabs' }} />
      {!ready && <div className="h-40 animate-pulse rounded-xl bg-muted" />}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          type="submit"
          disabled={!stripe || !ready || busy}
          className="h-11 flex-1 gap-2 rounded-lg bg-brand text-base text-white hover:bg-brand/85"
        >
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
          {busy ? t('billing.form.processing') : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" className="h-11" disabled={busy} onClick={onCancel}>
            {t('billing.form.back')}
          </Button>
        )}
      </div>
      <SecureNote />
    </form>
  )
}

export function SecureNote({ children }: { children?: ReactNode }) {
  const { t } = useTranslation(['dashboard', 'common'])
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Lock className="size-3 shrink-0" />
      {children ?? t('billing.page.secured')}
    </p>
  )
}
