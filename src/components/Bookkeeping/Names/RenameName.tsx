import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { InlineRename } from '../InlineRename'

/** step2: a payee's name with a pencil beside it — renamed in place; as is when it cannot be. */
export function RenameName({
  name,
  onRename,
  children,
}: {
  name: string
  onRename?: (to: string) => Promise<unknown>
  children: ReactNode
}) {
  const { t } = useTranslation(['names', 'common'])
  if (!onRename) return <>{children}</>
  return (
    <InlineRename value={name} onSave={onRename} label={t('rename', { name })}>
      {children}
    </InlineRename>
  )
}
