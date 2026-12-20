import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function BackLink() {
  const { t } = useTranslation(['register', 'common'])
  return (
    <Link
      to="/dashboard/register"
      className="mt-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeft size={14} /> {t('wizard.myBusinesses')}
    </Link>
  )
}
