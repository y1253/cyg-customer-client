import { useState } from 'react'
import { Loader2, XCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { billingDate, type Subscription } from '@/api/billing'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useCancelSubscription } from '@/hooks/subscription/useCancelSubscription'

/** Cancel at the end of the cycle already paid for — the app stays open until then. */
export function CancelPlanButton({ sub, size }: { sub: Subscription; size?: 'sm' }) {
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
