import { CheckCircle2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSubscription } from '@/hooks/subscription/useSubscription'
import { planStatus } from '@/lib/billing'

/** Someone with an open plan opened the page: what they have, and the way back. */
export function ActivePlan() {
  const { t } = useTranslation(['dashboard', 'common'])
  const sub = useSubscription()
  if (!sub.data) return null
  const status = planStatus(sub.data)
  return (
    <Card className="max-w-2xl rounded-2xl border-0 py-8 shadow-sm ring-1 ring-black/5">
      <CardHeader className="px-8">
        <CardTitle className="flex items-center gap-2 text-xl font-bold text-[#0B1C2C]">
          <CheckCircle2 className="size-5 text-emerald-600" /> {t('billing.page.activeTitle')}
        </CardTitle>
        <CardDescription>{status.label}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2 px-8">
        <Button className="bg-brand text-white hover:bg-brand/85" render={<Link to="/dashboard/bookkeeping" />} nativeButton={false}>
          {t('billing.page.back')}
        </Button>
        <Button variant="outline" render={<Link to="/dashboard/account" />} nativeButton={false}>
          {t('nav.account')}
        </Button>
      </CardContent>
    </Card>
  )
}
