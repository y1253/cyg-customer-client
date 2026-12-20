import { Trans, useTranslation } from 'react-i18next'
import { SubscriptionCard } from '@/components/Billing/SubscriptionCard'
import { PasswordCard } from './PasswordCard'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/Dashboard/PageHeader'
import { displayName } from '@/api/customerAuth'
import { useAuth } from '@/context/AuthContext'
import { useMe } from '@/hooks/useMe'
import { LanguageCard } from './LanguageCard'
import { ProfileForm } from './ProfileForm'

/** Profile, inside the dashboard shell (which owns the logo and Log out). */
export function AccountPage() {
  const { t } = useTranslation(['dashboard', 'common'])
  const { customer: cached } = useAuth()
  const me = useMe()
  const customer = me.data ?? cached

  if (!customer) return null

  return (
    <>
      <PageHeader title={t('account.title')} description={t('account.description')} />
      <Card className="max-w-2xl rounded-2xl border-0 py-8 shadow-sm ring-1 ring-black/5">
        <CardHeader className="flex items-center gap-4 px-8">
          {customer.avatarUrl ? (
            <img
              src={customer.avatarUrl}
              alt=""
              referrerPolicy="no-referrer"
              className="size-14 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-14 items-center justify-center rounded-full bg-brand text-xl font-bold text-white">
              {displayName(customer).charAt(0).toUpperCase()}
            </span>
          )}
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl font-bold text-[#0B1C2C]">{displayName(customer)}</CardTitle>
            <CardDescription className="text-base">{customer.email ?? customer.phone}</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-8">
          <p className="mb-6 text-sm text-muted-foreground">
            <Trans
              t={t}
              i18nKey="account.signedInWith"
              values={{ method: t(`account.method.${customer.authType}`) }}
              components={{ method: <span className="rounded-md bg-brand/10 px-2 py-0.5 font-medium text-brand" /> }}
            />
          </p>
          {/* Keyed on the server copy, so the fields re-seed when fresh data lands. */}
          <ProfileForm key={customer.id + ':' + (me.data ? 'fresh' : 'cached')} customer={customer} />
        </CardContent>
      </Card>
      {/* The server copy only: a profile cached before `hasPassword` existed lacks it. */}
      {/* step12c: a password signs in with the email — an account opened by phone adds one first. */}
      {me.data?.email && <PasswordCard customer={me.data} />}
      <SubscriptionCard />
      <LanguageCard />
    </>
  )
}
