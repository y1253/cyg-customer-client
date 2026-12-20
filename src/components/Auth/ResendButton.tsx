import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

/** "Resend code in 42s" → "Resend code". `wait` comes from `useCountdown`. */
export function ResendButton({
  wait,
  pending,
  onClick,
}: {
  wait: number
  pending: boolean
  onClick: () => void
}) {
  const { t } = useTranslation('auth')
  return (
    <Button
      type="button"
      variant="link"
      className="h-auto p-0"
      disabled={wait > 0 || pending}
      onClick={onClick}
    >
      {pending ? t('code.sending') : wait > 0 ? t('code.resendIn', { s: wait }) : t('code.resend')}
    </Button>
  )
}
