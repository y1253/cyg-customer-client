import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export function BackToLogin() {
  const { t } = useTranslation('auth')
  return (
    <>
      {t('forgot.remembered')}{' '}
      <Link to="/login" className="font-semibold text-brand-light hover:underline">
        {t('forgot.logIn')}
      </Link>
    </>
  )
}
