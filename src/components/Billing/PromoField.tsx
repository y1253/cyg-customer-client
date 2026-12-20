import { useState, type FormEvent } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRedeemPromo } from '@/hooks/subscription/useRedeemPromo'

/** "Have a promo code?" — a free subscription (N months or forever), no card. */
export function PromoField() {
  const { t } = useTranslation(['dashboard', 'common'])
  const navigate = useNavigate()
  const redeem = useRedeemPromo()
  const [code, setCode] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    const promoCode = code.trim()
    if (!promoCode) return
    redeem.mutate(promoCode, {
      // A moment to read the confirmation, then into the app.
      onSuccess: () => setTimeout(() => navigate('/dashboard/bookkeeping', { replace: true }), 1_200),
    })
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2 border-t pt-5">
      <label htmlFor="promo" className="text-sm font-semibold text-[#0B1C2C]">
        {t('billing.promo.have')}
      </label>
      <div className="flex gap-2">
        <Input
          id="promo"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t('billing.promo.placeholder')}
          autoComplete="off"
          className="h-10 uppercase placeholder:normal-case"
          disabled={redeem.isPending || redeem.isSuccess}
        />
        <Button type="submit" variant="outline" className="h-10" disabled={!code.trim() || redeem.isPending || redeem.isSuccess}>
          {redeem.isPending && <Loader2 className="animate-spin" />}
          {t('billing.promo.apply')}
        </Button>
      </div>
      {redeem.error && (
        <p role="alert" className="text-sm text-destructive">
          {redeem.error.message}
        </p>
      )}
      {redeem.isSuccess && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="size-4" /> {t('billing.page.redeemed')}
        </p>
      )}
    </form>
  )
}
