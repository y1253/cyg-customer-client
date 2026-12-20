import { useState } from 'react'
import { Mail, MessageCircle, MessageSquareText, QrCode } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuth } from '@/context/AuthContext'
import { useIntake } from '@/hooks/useIntake'
import { fmtPhone } from '@/lib/attachment-labels'
import { ActionRow } from '@/components/common/ActionRow'
import { BrowseWay } from './BrowseWay'
import { EmailPanel } from './EmailPanel'
import { QrPanel } from './QrPanel'

/** Every way to send documents in. */
export function SendWays() {
  const { t } = useTranslation(['assistant', 'common'])
  const { customer } = useAuth()
  const intake = useIntake()
  const number = intake.data?.numbers[0]
  const whatsapp = !!number && (intake.data?.whatsapp ?? []).includes(number)
  const email = intake.data?.email ?? null
  const [open, setOpen] = useState<'email' | 'qr' | null>(null)

  return (
    <div className="flex flex-col gap-1 border-t p-2">
      <p className="px-1 pt-0.5 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {t('documents.sendUs')}
      </p>
      {number && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-muted/50 px-2.5 py-2">
          <span className="mr-auto text-sm font-semibold text-[#0B1C2C] tabular-nums">{fmtPhone(number)}</span>
          <a
            href={`sms:${number}`}
            className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-medium text-brand ring-1 ring-brand/20 hover:bg-brand/5"
          >
            <MessageSquareText className="size-3.5" /> {t('documents.text')}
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
      )}
      {email && (
        <ActionRow
          variant="menu"
          icon={<Mail className="size-4" />}
          title={t('documents.emailTitle', { email })}
          hint={t('documents.emailHint')}
          active={open === 'email'}
          onClick={() => setOpen(open === 'email' ? null : 'email')}
        />
      )}
      {open === 'email' && email && <EmailPanel inbox={email} defaultTo={customer?.email ?? ''} />}
      <BrowseWay />
      <ActionRow
        variant="menu"
        icon={<QrCode className="size-4" />}
        title={t('documents.fromPhone')}
        hint={t('documents.fromPhoneHint')}
        active={open === 'qr'}
        onClick={() => setOpen(open === 'qr' ? null : 'qr')}
      />
      {open === 'qr' && <QrPanel />}
    </div>
  )
}
