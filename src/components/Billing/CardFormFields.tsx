import { useState, type FormEvent } from 'react'
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { Loader2, Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { SecureNote } from './SecureNote'

export function CardFormFields({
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
