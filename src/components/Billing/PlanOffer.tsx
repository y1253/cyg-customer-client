import { Check, Loader2, Lock, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useBillingConfig } from '@/hooks/useBillingConfig'
import { useStartSubscription } from '@/hooks/subscription/useStartSubscription'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { lockedReason, planPrice } from '@/lib/billing'
import { CardForm } from './CardForm'
import { SecureNote } from './SecureNote'
import { TrialMeters } from './TrialMeters'
import { PromoField } from './PromoField'

const FEATURES = ['books', 'ai', 'bank', 'receipts', 'reports', 'cancel'] as const

/** The plan, why the account is locked, Subscribe, and the promo field. */
export function PlanOffer() {
  const { t } = useTranslation(['dashboard', 'common'])
  const sub = useSubscription()
  // The subscription carries the price; the config is its fallback when that read failed.
  const config = useBillingConfig(!sub.data)
  const subscribe = useStartSubscription()
  const navigate = useNavigate()
  const clientSecret = subscribe.data?.clientSecret ?? null
  const price = planPrice(sub.data?.price ?? config.data?.price ?? null)

  return (
    <Card className="max-w-2xl rounded-2xl border-0 py-8 shadow-sm ring-1 ring-black/5">
      <CardHeader className="px-8">
        {sub.data?.access.reason === 'TRIAL' ? (
          <div className="mb-3 flex flex-col gap-3 rounded-xl bg-brand/5 px-3 py-3 ring-1 ring-brand/20">
            <p className="flex items-start gap-2 text-sm text-[#0B1C2C]">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>
                <span className="font-semibold">{t('billing.page.trialTitle')}</span> — {t('billing.page.trialNote')}
              </span>
            </p>
            {sub.data.access.trial && <TrialMeters trial={sub.data.access.trial} />}
          </div>
        ) : sub.data && (
          <p className="mb-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2.5 text-sm text-amber-900 ring-1 ring-amber-600/20">
            <Lock className="mt-0.5 size-4 shrink-0" />
            {lockedReason(sub.data)}
          </p>
        )}
        <CardDescription className="font-medium text-brand">{t('billing.page.plan')}</CardDescription>
        <CardTitle className="text-3xl font-bold tracking-[-0.02em] text-[#0B1C2C]">
          {price ?? t('billing.page.notSetUp')}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 px-8">
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-2 text-sm text-[#0B1C2C]">
              <Check className="mt-0.5 size-4 shrink-0 text-brand" />
              {t(`billing.page.features.${f}`)}
            </li>
          ))}
        </ul>

        {clientSecret && price ? (
          <div className="flex flex-col gap-3 border-t pt-5">
            <p className="text-sm font-semibold text-[#0B1C2C]">{t('billing.form.payTitle')}</p>
            <CardForm
              clientSecret={clientSecret}
              mode="PAYMENT"
              submitLabel={t('billing.form.pay', { price })}
              returnPath="/dashboard/subscribe?done=1"
              onDone={() => navigate('/dashboard/subscribe?done=1', { replace: true })}
              onCancel={() => subscribe.reset()}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Button
              disabled={!price || subscribe.isPending}
              onClick={() => subscribe.mutate()}
              className="h-11 gap-2 rounded-lg bg-brand text-base text-white hover:bg-brand/85"
            >
              {subscribe.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              {subscribe.isPending ? t('billing.opening') : t('billing.subscribe')}
            </Button>
            <SecureNote />
            {subscribe.error && (
              <p role="alert" className="text-sm text-destructive">
                {subscribe.error.message}
              </p>
            )}
          </div>
        )}

        {!clientSecret && <PromoField />}
      </CardContent>
    </Card>
  )
}
