import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Laptop, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CALL_ME_KEY, fetchCallMe } from '@/api/assistant'
import type { LiveVoice } from '@/api/live'
import { useAuth } from '@/context/AuthContext'
import { useBook } from '@/hooks/useBook'
import { cn } from '@/lib/utils'
import { PhoneNumberDialog } from './PhoneNumberDialog'

/**
 * 2026-12-11: how the customer talks during live assistance or a screen recording — THIS
 * COMPUTER (the mic, the default) or a PHONE CALL we place while the screen stays shared.
 * Shown only while the AI phone is on. Picking the phone with no number on the account asks
 * for one first (`PhoneNumberDialog`); cancelling it keeps "This computer".
 */
export function VoiceChoice({
  value,
  onChange,
  disabled,
}: {
  value: LiveVoice
  onChange: (voice: LiveVoice) => void
  disabled?: boolean
}) {
  const { t } = useTranslation('assistant')
  const { customer } = useAuth()
  const book = useBook()
  const [asking, setAsking] = useState(false)
  const calls = useQuery({
    queryKey: book.key(CALL_ME_KEY),
    queryFn: () => fetchCallMe(book.auth),
    enabled: !!book.token,
    staleTime: 5 * 60_000,
  })
  const voice = calls.data?.voice ?? calls.data?.available ?? false
  if (!voice) return null
  const phone = customer?.phone?.trim() || null

  const pick = (v: LiveVoice) => {
    if (v === 'PHONE' && !phone) setAsking(true)
    else onChange(v)
  }

  return (
    <div className="grid gap-1.5">
      <p className="text-sm font-medium text-[#0B1C2C]">{t('live.talkThrough')}</p>
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="radiogroup">
        {(['WEB', 'PHONE'] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="radio"
            aria-checked={value === v}
            disabled={disabled}
            onClick={() => pick(v)}
            className={cn(
              'flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors disabled:opacity-60',
              value === v && 'bg-white text-[#0B1C2C] shadow-sm',
            )}
          >
            {v === 'WEB' ? <Laptop className="size-4" /> : <Phone className="size-4" />}
            {v === 'WEB' ? t('live.voiceWeb') : t('live.voicePhone')}
          </button>
        ))}
      </div>
      {value === 'PHONE' && phone && (
        <p className="text-xs text-muted-foreground">
          {t('live.willCall', { phone })}{' '}
          <button
            type="button"
            disabled={disabled}
            onClick={() => setAsking(true)}
            className="font-medium text-brand underline-offset-2 hover:underline"
          >
            {t('live.changePhone')}
          </button>
        </p>
      )}
      <PhoneNumberDialog
        open={asking}
        onOpenChange={setAsking}
        onSaved={() => {
          setAsking(false)
          onChange('PHONE')
        }}
      />
    </div>
  )
}
