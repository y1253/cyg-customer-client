import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { SUBMIT_CLASS } from '@/components/Auth/AuthLayout'
import { type ContactMethod, type Customer } from '@/api/customerAuth'
import { AddEmailField } from './AddEmailField'
import { useUpdateMe } from '@/hooks/useUpdateMe'
import { useIntake } from '@/hooks/useIntake'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { sendVerb } from '@/lib/intake'

const CONTACT_METHODS: ContactMethod[] = ['EMAIL', 'WHATSAPP', 'SMS', 'CALL']

export function ProfileForm({ customer }: { customer: Customer }) {
  const { t } = useTranslation(['dashboard', 'common'])
  // A locked account opens this page too; the intake numbers are a bookkeeping route (402).
  const intake = useIntake(useSubscription().data?.access.active === true)
  const update = useUpdateMe()
  const [name, setName] = useState(customer.name)
  const [phone, setPhone] = useState(customer.phone ?? '')
  const [contact, setContact] = useState<ContactMethod | null>(customer.preferredContact ?? null)
  const [alerts, setAlerts] = useState(customer.transactionAlerts ?? true)
  const [saved, setSaved] = useState(false)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    update.mutate(
      { name, phone: phone.trim() || null, preferredContact: contact, transactionAlerts: alerts },
      { onSuccess: () => setSaved(true) },
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">{t('account.fullName')}</Label>
        <Input
          id="name"
          autoComplete="name"
          className="h-11"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      {customer.email ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t('account.email')}</Label>
          <Input id="email" className="h-11" value={customer.email} disabled />
        </div>
      ) : (
        <AddEmailField />
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">{t('account.phone')}</Label>
        <Input
          id="phone"
          type="tel"
          autoComplete="tel"
          className="h-11"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />
        <p className="text-xs text-muted-foreground">
          {t('account.phoneHelp', { verb: sendVerb(intake.data) })}
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="contact">{t('account.contact')}</Label>
        <Select value={contact} onValueChange={(v) => setContact((v as ContactMethod | null) ?? null)}>
          <SelectTrigger id="contact" className="h-11 w-full">
            <SelectValue>
              {(v: ContactMethod | null) => (v ? t(`account.contactMethod.${v}`) : t('account.noPreference'))}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CONTACT_METHODS.map((m) => (
              <SelectItem key={m} value={m}>
                {t(`account.contactMethod.${m}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-xs text-muted-foreground">{t('account.contactHelp')}</p>
      </div>
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor="transaction-alerts">{t('account.alerts')}</Label>
          <p className="text-xs text-muted-foreground">{t('account.alertsHelp')}</p>
        </div>
        <Switch id="transaction-alerts" checked={alerts} onCheckedChange={setAlerts} className="mt-0.5" />
      </div>
      {update.error && (
        <p role="alert" className="text-sm text-destructive">
          {update.error.message}
        </p>
      )}
      {saved && <p className="text-sm text-brand">{t('account.saved')}</p>}
      <Button type="submit" disabled={update.isPending} className={SUBMIT_CLASS}>
        {update.isPending ? t('common:actions.saving') : t('account.saveChanges')}
      </Button>
    </form>
  )
}
