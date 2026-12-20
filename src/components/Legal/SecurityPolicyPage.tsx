import { useTranslation } from 'react-i18next'
import { LegalLayout } from './LegalLayout'
import { SecurityPolicyPageFr } from './SecurityPolicyPageFr'
import { SecurityPolicyPageEn } from './SecurityPolicyPageEn'

export function SecurityPolicyPage() {
  const { t, i18n } = useTranslation('legal')
  return (
    <LegalLayout title={t('securityTitle')} updated="2026-10-20">
      {i18n.resolvedLanguage === 'en' ? <SecurityPolicyPageEn /> : <SecurityPolicyPageFr />}
    </LegalLayout>
  )
}
