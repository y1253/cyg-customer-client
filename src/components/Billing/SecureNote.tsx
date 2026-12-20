import { type ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function SecureNote({ children }: { children?: ReactNode }) {
  const { t } = useTranslation(['dashboard', 'common'])
  return (
    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <Lock className="size-3 shrink-0" />
      {children ?? t('billing.page.secured')}
    </p>
  )
}
