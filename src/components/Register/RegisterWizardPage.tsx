import { useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'
import { useRegistration } from '@/hooks/registrations/useRegistration'
import { BackLink } from './BackLink'
import { RegisterWizard } from './RegisterWizard'
import { Submitted } from './Submitted'

/** `/dashboard/register/:id` — loads the saved draft, then hands it to the form. */
export function RegisterWizardPage() {
  const id = Number(useParams().id)
  const reg = useRegistration(id)
  const { t } = useTranslation(['register', 'common'])

  if (reg.isPending) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    )
  }
  if (reg.isError || !reg.data) {
    return (
      <div className="mx-auto max-w-2xl text-sm">
        <p className="text-destructive">{reg.error?.message ?? t('wizard.notFound')}</p>
        <BackLink />
      </div>
    )
  }
  if (!reg.data.isDraft) {
    return <Submitted supportNumber={reg.data.supportNumber} />
  }
  return <RegisterWizard registration={reg.data} />
}
