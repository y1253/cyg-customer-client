import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { CALL_ME_KEY } from '@/api/assistant'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useCallMe } from '@/hooks/assistant/useCallMe'
import { useRequestCallMe } from '@/hooks/assistant/useRequestCallMe'
import { useBook } from '@/hooks/useBook'
import { useUpdateMe } from '@/hooks/useUpdateMe'
import { PhonePromptForm } from './PhonePromptForm'

/**
 * step2: "Call me" in the chat of one statement or one attachment. The AI phones the
 * customer's own number about it, explains what is wrong, listens and fixes it on the call;
 * what was said is added to the chat afterwards. The answer ("Calling you…" or why not) is
 * written into the chat by the server, so it shows there.
 * step8 (2026-11-11, `pic17.png`): shown whenever the AI phone is on — with no phone on the
 * account, a click asks for one (saved on the profile, `PATCH me`) and then calls. Hidden
 * only when calls are not set up at all.
 */
export function CallMeButton({
  target,
  disabled,
}: {
  target: { statementId: number } | { attachmentId: number }
  disabled?: boolean
}) {
  const { t } = useTranslation(['assistant', 'common'])
  const book = useBook()
  const queryClient = useQueryClient()
  const [asking, setAsking] = useState(false)
  const [phone, setPhone] = useState('')
  const updateMe = useUpdateMe()
  const available = useCallMe()
  const call = useRequestCallMe(target)
  const data = available.data
  // Older servers answer only `available`.
  const voice = data?.voice ?? data?.available ?? false
  if (!voice) return null
  const hasPhone = data?.hasPhone ?? data?.available ?? false

  const button = (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      title={call.isPending ? t('callMe.calling') : hasPhone ? t('callMe.about') : t('callMe.aboutAddPhone')}
      aria-label={t('callMe.about')}
      disabled={disabled || call.isPending}
      onClick={hasPhone ? () => call.mutate() : undefined}
    >
      <Phone />
    </Button>
  )
  if (hasPhone) return button

  return (
    <Popover open={asking} onOpenChange={setAsking}>
      <PopoverTrigger render={button} />
      <PopoverContent align="start" className="w-72">
        <PhonePromptForm
          className="flex flex-col gap-2"
          inputClassName="h-8"
          phone={phone}
          onPhoneChange={setPhone}
          pending={updateMe.isPending}
          error={updateMe.error}
          submitLabel={t('callMe.callMe')}
          onSave={(number) =>
            updateMe.mutate(
              { phone: number },
              {
                onSuccess: async () => {
                  setAsking(false)
                  await queryClient.invalidateQueries({ queryKey: book.key(CALL_ME_KEY) })
                  call.mutate()
                },
              },
            )
          }
        >
          <p className="text-sm font-medium text-[#0B1C2C]">{t('callMe.whatNumber')}</p>
          <p className="text-xs text-muted-foreground">{t('callMe.savedNote')}</p>
        </PhonePromptForm>
      </PopoverContent>
    </Popover>
  )
}
