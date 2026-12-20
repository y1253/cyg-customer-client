import { useState } from 'react'
import { MessageCircle, MessageSquareText, Mic, MonitorUp, Phone, PhoneCall, Send, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useLive } from '@/components/LiveAssist/LiveContext'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/AuthContext'
import { useRequestCallMe } from '@/hooks/assistant/useRequestCallMe'
import { useRequestWelcomeText } from '@/hooks/assistant/useRequestWelcomeText'
import { useIntake } from '@/hooks/useIntake'
import { useUpdateMe } from '@/hooks/useUpdateMe'
import { fmtPhone } from '@/lib/attachment-labels'
import { cn } from '@/lib/utils'
import { ActionRow } from '@/components/common/ActionRow'
import { PhonePromptForm } from './PhonePromptForm'

/**
 * step2 (2026-11-09): what the bubble offers on hover — chat on the web (typed or dictated),
 * our AI number (call, text, WhatsApp), "Call me" and "Text me a welcome". Call me and the
 * welcome text need the customer's phone: without one the card asks for it first.
 */
export function ReachCard({ onChat, onLive }: { onChat: (dictate: boolean) => void; onLive: () => void }) {
  const { t } = useTranslation(['assistant', 'common'])
  const live = useLive()
  const { customer } = useAuth()
  const intake = useIntake()
  const updateMe = useUpdateMe()
  const [phone, setPhone] = useState('')
  const [asking, setAsking] = useState<'call' | 'welcome' | null>(null)
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null)
  const callMe = useRequestCallMe({})
  const welcome = useRequestWelcomeText()

  const number = intake.data?.numbers[0]
  const whatsapp = !!number && (intake.data?.whatsapp ?? []).includes(number)
  const voice = !!intake.data?.voice
  const hasPhone = !!customer?.phone

  const run = (what: 'call' | 'welcome') => {
    setNote(null)
    const m = what === 'call' ? callMe : welcome
    m.mutate(undefined, {
      onSuccess: (r) =>
        setNote({
          ok: r.ok,
          text: r.ok && what === 'call' ? t('floating.pickUp', { message: r.message }) : r.message,
        }),
      onError: (e) => setNote({ ok: false, text: e.message }),
    })
  }
  const ask = (what: 'call' | 'welcome') => (hasPhone ? run(what) : setAsking(what))

  return (
    <div className="flex flex-col">
      <div className="rounded-t-xl bg-gradient-to-br from-[#0B1C2C] to-[#12384a] px-4 py-3 text-white">
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <Sparkles className="size-4 text-[#47c4bc]" /> {t('floating.title')}
        </p>
        <p className="text-xs text-white/70">{t('floating.subtitle')}</p>
      </div>

      <div className="flex flex-col gap-0.5 p-1.5">
        <div className="flex items-center gap-1">
          <div className="min-w-0 flex-1">
            <ActionRow icon={<MessageCircle className="size-4" />} title={t('floating.chatWeb')}
              hint={t('floating.chatWebHint')} onClick={() => onChat(false)} />
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mr-1 shrink-0 gap-1.5 rounded-full"
            title={t('floating.dictateTitle')}
            onClick={() => onChat(true)}
          >
            <Mic className="size-3.5" /> {t('floating.dictate')}
          </Button>
        </div>

        {/* 2026-12-08: share this tab and talk it through with the AI (live assistance). */}
        {live.connected && live.phase !== 'live' && (
          <ActionRow
            icon={<MonitorUp className="size-4" />}
            title={t('floating.liveTitle')}
            hint={t('floating.liveHint')}
            busy={live.phase === 'starting'}
            onClick={onLive}
          />
        )}

        {number && (
          <div className="mx-1 my-1 rounded-xl bg-muted/50 p-2.5">
            <p className="text-xs text-muted-foreground">
              {voice
                ? whatsapp
                  ? t('floating.reach.callTextWhatsapp')
                  : t('floating.reach.callText')
                : whatsapp
                  ? t('floating.reach.textWhatsapp')
                  : t('floating.reach.text')}
            </p>
            <p className="text-base font-semibold text-[#0B1C2C] tabular-nums">{fmtPhone(number)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {voice && (
                <a
                  href={`tel:${number}`}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-[#0B1C2C] ring-1 ring-black/10 hover:bg-muted"
                >
                  <Phone className="size-3.5" /> {t('floating.call')}
                </a>
              )}
              <a
                href={`sms:${number}`}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-brand ring-1 ring-brand/20 hover:bg-brand/5"
              >
                <MessageSquareText className="size-3.5" /> {t('floating.text')}
              </a>
              {whatsapp && (
                <a
                  href={`https://wa.me/${number.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 hover:bg-emerald-100"
                >
                  <MessageCircle className="size-3.5" /> WhatsApp
                </a>
              )}
            </div>
          </div>
        )}

        {voice && (
          <ActionRow
            icon={<PhoneCall className="size-4" />}
            title={t('floating.callMe')}
            hint={hasPhone ? t('floating.callMeHintPhone', { phone: fmtPhone(customer!.phone!) }) : t('floating.callMeHint')}
            tone="navy"
            busy={callMe.isPending}
            onClick={() => ask('call')}
          />
        )}
        {number && (
          <ActionRow
            icon={<Send className="size-4" />}
            title={t('floating.welcomeTitle')}
            hint={t('floating.welcomeHint')}
            tone="green"
            busy={welcome.isPending}
            onClick={() => ask('welcome')}
          />
        )}

        {asking && (
          <PhonePromptForm
            className="mx-1 mt-1 flex flex-col gap-1.5 rounded-xl bg-muted/50 p-2.5"
            inputClassName="h-8 bg-white"
            phone={phone}
            onPhoneChange={setPhone}
            pending={updateMe.isPending}
            error={updateMe.error}
            submitLabel={asking === 'call' ? t('floating.callMe') : t('common:actions.send')}
            onSave={(number) =>
              updateMe.mutate(
                { phone: number },
                {
                  onSuccess: () => {
                    const what = asking
                    setAsking(null)
                    run(what)
                  },
                },
              )
            }
          >
            <p className="text-xs text-muted-foreground">{t('floating.phonePrompt')}</p>
          </PhonePromptForm>
        )}

        {note && (
          <p
            role="status"
            className={cn(
              'mx-1 mt-1 rounded-lg px-2.5 py-1.5 text-xs',
              note.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-destructive',
            )}
          >
            {note.text}
          </p>
        )}
      </div>
    </div>
  )
}
