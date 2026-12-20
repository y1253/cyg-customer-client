import { useTranslation } from 'react-i18next'
import { LegalLayout } from './LegalLayout'
import { PrivacyPageFr } from './PrivacyPageFr'
import { PrivacyPageEn } from './PrivacyPageEn'

export function PrivacyPage() {
  const { t, i18n } = useTranslation('legal')
  return (
    <LegalLayout title={t('privacyTitle')} updated="2026-10-20">
      {i18n.resolvedLanguage === 'en' ? <PrivacyPageEn /> : <PrivacyPageFr />}
    </LegalLayout>
  )
}
