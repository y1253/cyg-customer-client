import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { InlineRename } from '../InlineRename'

/**
 * step2 (2026-11-08): the folder header's name renamed in place — the account everywhere (rows,
 * rules, the connected bank), through `POST accounts/rename`. The pencil sits beside the
 * header's toggle button, never inside it.
 */
export function FolderRename({
  account,
  onRename,
  children,
}: {
  account: string | null
  onRename?: (to: string) => Promise<unknown>
  children: ReactNode
}) {
  const { t } = useTranslation(['books', 'common'])
  if (!account || !onRename) return <>{children}</>
  return (
    <InlineRename value={account} onSave={onRename} label={t('statements.renameAccount', { name: account })} className="flex-1">
      {children}
    </InlineRename>
  )
}
