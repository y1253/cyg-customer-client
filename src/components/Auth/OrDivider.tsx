import { useTranslation } from 'react-i18next'

/** "or" rule between the Google button and the email form. */
export function OrDivider() {
  const { t } = useTranslation('auth')
  return (
    <div className="flex items-center gap-3 text-xs uppercase tracking-[2px] text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {t('layout.or')}
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}
