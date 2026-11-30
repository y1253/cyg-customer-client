import { useState } from 'react'
import { CreditCard, Loader2, RotateCcw, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { billingDate, type Subscription } from '@/api/billing'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  useCancelSubscription,
  useRefreshSubscription,
  useResumeSubscription,
  useSetDefaultCard,
  useStartCardUpdate,
} from '@/hooks/useSubscription'
import { CardForm } from './CardForm'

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

/** A new card in Stripe's form (a SetupIntent); a failed renewal is charged again with it. */
export function ChangeCardButton({ size, className }: { size?: 'sm'; className?: string }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const [open, setOpen] = useState(false)
  const start = useStartCardUpdate()
  const save = useSetDefaultCard()
  const refresh = useRefreshSubscription()

  function onOpenChange(next: boolean) {
    setOpen(next)
    if (next) start.mutate()
    else start.reset()
  }

  return (
    <>
      <Button variant="outline" size={size} className={className} onClick={() => onOpenChange(true)}>
        <CreditCard /> {t('billing.manage.changeCard')}
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('billing.manage.changeCardTitle')}</DialogTitle>
            <DialogDescription>{t('billing.manage.changeCardText')}</DialogDescription>
          </DialogHeader>
          {start.error ? (
            <p role="alert" className="text-sm text-destructive">
              {start.error.message}
            </p>
          ) : start.data ? (
            <CardForm
              clientSecret={start.data.clientSecret}
              mode="SETUP"
              submitLabel={t('billing.manage.saveCard')}
              returnPath="/dashboard/account"
              onDone={async (paymentMethodId) => {
                if (paymentMethodId) await save.mutateAsync(paymentMethodId)
                else await refresh.mutateAsync()
                onOpenChange(false)
              }}
            />
          ) : (
            <div className="h-48 animate-pulse rounded-xl bg-muted" />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}

/** Cancel at the end of the cycle already paid for — the app stays open until then. */
function CancelPlanButton({ sub, size }: { sub: Subscription; size?: 'sm' }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const [open, setOpen] = useState(false)
  const cancel = useCancelSubscription()
  const until = sub.currentPeriodEnd ? billingDate(sub.currentPeriodEnd) : null

  return (
    <>
      <Button variant="ghost" size={size} className="text-muted-foreground hover:text-destructive" onClick={() => setOpen(true)}>
        <XCircle /> {t('billing.manage.cancel')}
      </Button>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) cancel.reset()
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('billing.manage.cancelTitle')}</DialogTitle>
            <DialogDescription>
              {until ? t('billing.manage.cancelText', { date: until }) : t('billing.manage.cancelTextNoDate')}
            </DialogDescription>
          </DialogHeader>
          {cancel.error && (
            <p role="alert" className="text-sm text-destructive">
              {cancel.error.message}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={cancel.isPending} onClick={() => setOpen(false)}>
              {t('billing.manage.keep')}
            </Button>
            <Button
              variant="destructive"
              disabled={cancel.isPending}
              onClick={() => cancel.mutate(undefined, { onSuccess: () => setOpen(false) })}
            >
              {cancel.isPending && <Loader2 className="animate-spin" />}
              {t('billing.manage.confirmCancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

/** Undo a cancel while the cycle is still running. */
function ResumePlanButton({ size }: { size?: 'sm' }) {
  const { t } = useTranslation(['dashboard', 'common'])
  const resume = useResumeSubscription()
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        size={size}
        className="bg-brand text-white hover:bg-brand/85"
        disabled={resume.isPending}
        onClick={() => resume.mutate()}
      >
        {resume.isPending ? <Loader2 className="animate-spin" /> : <RotateCcw />}
        {t('billing.manage.resume')}
      </Button>
      {resume.error && (
        <span role="alert" className="text-sm text-destructive">
          {resume.error.message}
        </span>
      )}
    </span>
  )
}
