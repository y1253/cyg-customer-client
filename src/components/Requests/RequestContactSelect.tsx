import { useState } from 'react'
import { Loader2, Mail, MessageSquare, Phone } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { REQUEST_CONTACT_METHODS, type FeatureRequest, type RequestContactMethod } from '@/api/featureRequests'
import { PhoneNumberDialog } from '@/components/LiveAssist/PhoneNumberDialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { useSetRequestContact } from '@/hooks/feature-requests/useSetRequestContact'

const ICON = { CALL: Phone, SMS: MessageSquare, EMAIL: Mail } as const

/**
 * 2026-12-13: "Updates by: Phone call / Text message / Email" on a request's card. It starts on
 * their account's contact method (marked "default"); picking that one again goes back to
 * following the account. A call or a text with no phone on the account asks for the number first.
 */
export function RequestContactSelect({ request: r }: { request: FeatureRequest }) {
  const { t } = useTranslation('dashboard')
  const { customer } = useAuth()
  const save = useSetRequestContact()
  const [askPhone, setAskPhone] = useState<RequestContactMethod | null>(null)
  const current = r.contactMethod ?? r.defaultContact

  const choose = (method: RequestContactMethod) => {
    if (method === current) return
    if (method !== 'EMAIL' && !customer?.phone) {
      setAskPhone(method)
      return
    }
    save.mutate({ id: r.id, method: method === r.defaultContact ? null : method })
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className="text-muted-foreground">{t('requests.contact.label')}</span>
      <Select value={current} onValueChange={(v) => v && choose(v as RequestContactMethod)}>
        <SelectTrigger size="sm" className="h-7 gap-1.5 px-2 text-xs" aria-label={t('requests.contact.label')}>
          <SelectValue>
            {(v: RequestContactMethod) => {
              const Icon = ICON[v]
              return (
                <span className="inline-flex items-center gap-1.5">
                  <Icon className="size-3.5" />
                  {t(`requests.contact.method.${v}`)}
                </span>
              )
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="min-w-48">
          {REQUEST_CONTACT_METHODS.map((m) => {
            const Icon = ICON[m]
            return (
              <SelectItem key={m} value={m} disabled={m === 'EMAIL' && !customer?.email}>
                <Icon className="size-3.5" />
                {t(`requests.contact.method.${m}`)}
                {m === r.defaultContact && (
                  <span className="text-muted-foreground">{t('requests.contact.default')}</span>
                )}
              </SelectItem>
            )
          })}
        </SelectContent>
      </Select>
      {save.isPending && <Loader2 className="size-3.5 animate-spin text-muted-foreground" />}
      {save.isError && <span className="text-destructive">{save.error.message}</span>}
      <PhoneNumberDialog
        open={askPhone !== null}
        onOpenChange={(o) => !o && setAskPhone(null)}
        title={askPhone === 'SMS' ? t('requests.contact.whatTextNumber') : undefined}
        onSaved={() => {
          const method = askPhone
          setAskPhone(null)
          if (method) save.mutate({ id: r.id, method: method === r.defaultContact ? null : method })
        }}
      />
    </span>
  )
}
