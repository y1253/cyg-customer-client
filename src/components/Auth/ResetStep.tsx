import { useState, type FormEvent } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useCountdown } from '@/hooks/useCountdown'
import { useTurnstile } from '@/hooks/useTurnstile'
import { useForgotPassword } from '@/hooks/useForgotPassword'
import { useResetPassword } from '@/hooks/useResetPassword'
import { AuthLayout, SUBMIT_CLASS } from './AuthLayout'
import { CodeInput } from './CodeInput'
import { ResendButton } from './ResendButton'
import { passwordProblem } from '@/lib/password'
import { NewPasswordFields } from './NewPasswordFields'
import { BackToLogin } from './BackToLogin'

/** Step 2: the code from the email plus the new password. */
export function ResetStep({
  email,
  onDone,
  onChangeEmail,
}: {
  email: string
  onDone: () => void
  onChangeEmail: () => void
}) {
  const { t } = useTranslation('auth')
  const reset = useResetPassword()
  const resend = useForgotPassword()
  // "Resend" asks forgot-password again, so it needs a fresh token of its own.
  const human = useTurnstile()
  const countdown = useCountdown()
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (code.length !== 6) return setFormError(t('errors.enterCode'))
    const problem = passwordProblem(password, confirm)
    if (problem) return setFormError(problem)
    setFormError(null)
    reset.mutate({ email, code, newPassword: password }, { onSuccess: onDone })
  }

  function onResend() {
    reset.reset()
    if (human.required && !human.token) return setFormError(human.pendingMessage)
    setFormError(null)
    resend.mutate(
      { email, turnstileToken: human.token },
      {
        onSuccess: () => {
          setCode('')
          countdown.restart()
        },
        onSettled: human.consume,
      },
    )
  }

  const error = formError ?? reset.error?.message ?? resend.error?.message

  return (
    <AuthLayout
      title={t('forgot.resetTitle')}
      description={t('forgot.resetDescription')}
      footer={<BackToLogin />}
    >
      <p className="text-sm text-muted-foreground">
        <Trans t={t} i18nKey="forgot.sentTo" values={{ email }} components={{ b: <b className="font-semibold text-foreground" /> }} />
      </p>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <CodeInput id="reset-code" label={t('fields.code')} value={code} onChange={setCode} />
        <NewPasswordFields
          password={password}
          confirm={confirm}
          onPassword={setPassword}
          onConfirm={setConfirm}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {resend.isSuccess && !error && (
          <p className="text-sm text-muted-foreground">{t('code.newOnItsWay')}</p>
        )}
        {human.widget}
        <Button type="submit" disabled={reset.isPending} className={SUBMIT_CLASS}>
          {reset.isPending ? t('forgot.saving') : t('forgot.save')}
        </Button>
      </form>
      <div className="flex items-center justify-between text-sm">
        <Button variant="link" className="h-auto p-0" onClick={onChangeEmail}>
          {t('forgot.otherEmail')}
        </Button>
        <ResendButton wait={countdown.left} pending={resend.isPending} onClick={onResend} />
      </div>
    </AuthLayout>
  )
}
