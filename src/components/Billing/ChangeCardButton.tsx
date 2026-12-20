import { useState } from 'react'
import { CreditCard } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useRefreshSubscription } from '@/hooks/subscription/useRefreshSubscription'
import { useSetDefaultCard } from '@/hooks/subscription/useSetDefaultCard'
import { useStartCardUpdate } from '@/hooks/subscription/useStartCardUpdate'
import { CardForm } from './CardForm'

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
