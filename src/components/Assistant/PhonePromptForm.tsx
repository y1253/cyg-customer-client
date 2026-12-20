import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ErrorText } from '@/components/common/ErrorText'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface PhonePromptFormProps {
  /** What the form says above the field. */
  children: ReactNode
  phone: string
  onPhoneChange: (phone: string) => void
  /** Called with the trimmed number (never empty). */
  onSave: (phone: string) => void
  pending: boolean
  error: unknown
  submitLabel: string
  className?: string
  inputClassName?: string
}

/** "What number should we call?" — a phone field and a button, for Call me / Text me when the account has no phone. */
export function PhonePromptForm({
  children,
  phone,
  onPhoneChange,
  onSave,
  pending,
  error,
  submitLabel,
  className,
  inputClassName,
}: PhonePromptFormProps) {
  const { t } = useTranslation('assistant')
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        if (!phone.trim()) return
        onSave(phone.trim())
      }}
    >
      {children}
      <div className="flex gap-1.5">
        <Input
          autoFocus
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={phone}
          placeholder={t('callMe.phonePlaceholder')}
          onChange={(e) => onPhoneChange(e.target.value)}
          className={inputClassName}
        />
        <Button
          type="submit"
          size="sm"
          disabled={pending || !phone.trim()}
          className="bg-brand text-white hover:bg-brand/85"
        >
          {pending ? <Loader2 className="size-3.5 animate-spin" /> : submitLabel}
        </Button>
      </div>
      <ErrorText error={error} size="xs" />
    </form>
  )
}
