import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useTurnstile } from '@/hooks/useTurnstile'
import { useForgotPassword } from '@/hooks/useForgotPassword'
import { AuthLayout, SUBMIT_CLASS } from './AuthLayout'
import { BackToLogin } from './BackToLogin'
import { ResetStep } from './ResetStep'

/** Forgot password: email → emailed 6-digit code + new password → signed in. */
export function ForgotPasswordPage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const location = useLocation()
  const forgot = useForgotPassword()
  const human = useTurnstile()
  // The login page hands over whatever was typed in its email field.
  const [email, setEmail] = useState(
    () => (location.state as { email?: string } | null)?.email ?? '',
  )
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setFormError(t('errors.invalidEmail'))
    if (human.required && !human.token) return setFormError(human.pendingMessage)
    setFormError(null)
    forgot.mutate(
      { email: email.trim(), turnstileToken: human.token },
      { onSuccess: (out) => setSentTo(out.email), onSettled: human.consume },
    )
  }

  if (sentTo) {
    return (
      <ResetStep
        email={sentTo}
        onDone={() => navigate('/dashboard', { replace: true })}
        onChangeEmail={() => {
          forgot.reset()
          setSentTo(null)
        }}
      />
    )
  }

  const error = formError ?? forgot.error?.message

  return (
    <AuthLayout
      title={t('forgot.title')}
      description={t('forgot.description')}
      footer={<BackToLogin />}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('fields.email')}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            className="h-11"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        {human.widget}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" disabled={forgot.isPending} className={SUBMIT_CLASS}>
          {forgot.isPending ? t('forgot.sendingCode') : t('forgot.submit')}
        </Button>
      </form>
    </AuthLayout>
  )
}
