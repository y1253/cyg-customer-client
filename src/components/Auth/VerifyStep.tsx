import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useCountdown } from '@/hooks/useCountdown'
import { useResendSignupCode } from '@/hooks/useResendSignupCode'
import { useVerifySignup } from '@/hooks/useVerifySignup'
import { AuthLayout, SUBMIT_CLASS } from './AuthLayout'
import { CodeInput } from './CodeInput'
import { ResendButton } from './ResendButton'

/** Step 2: the 6-digit code from the email. The account is created when it checks out. */
export function VerifyStep({
  email,
  onVerified,
  onChangeEmail,
}: {
  email: string
  onVerified: () => void
  onChangeEmail: () => void
}) {
  const { t } = useTranslation('auth')
  const verify = useVerifySignup()
  const resend = useResendSignupCode()
  const [code, setCode] = useState('')
  const countdown = useCountdown()

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (code.length !== 6) return
    verify.mutate({ email, code }, { onSuccess: onVerified })
  }

  function onResend() {
    verify.reset()
    resend.mutate(email, {
      onSuccess: () => {
        setCode('')
        countdown.restart()
      },
    })
  }

  const error = verify.error?.message ?? resend.error?.message

  return (
    <AuthLayout
      title={t('signup.verifyTitle')}
      description={t('signup.verifyDescription')}
      footer={
        <>
          {t('signup.haveAccount')}{' '}
          <Link to="/login" className="font-semibold text-brand-light hover:underline">
            {t('signup.logIn')}
          </Link>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">
        <Trans t={t} i18nKey="signup.sentTo" values={{ email }} components={{ b: <b className="font-semibold text-foreground" /> }} />
      </p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <CodeInput id="signup-code" label={t('fields.verificationCode')} value={code} onChange={setCode} />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {resend.isSuccess && !error && (
          <p className="text-sm text-muted-foreground">{t('code.newOnItsWay')}</p>
        )}
        <Button
          type="submit"
          disabled={verify.isPending || code.length !== 6}
          className={SUBMIT_CLASS}
        >
          {verify.isPending ? t('signup.verifying') : t('signup.verifySubmit')}
        </Button>
      </form>
      <div className="flex items-center justify-between text-sm">
        <Button variant="link" className="h-auto p-0" onClick={onChangeEmail}>
          {t('signup.otherEmail')}
        </Button>
        <ResendButton wait={countdown.left} pending={resend.isPending} onClick={onResend} />
      </div>
    </AuthLayout>
  )
}
