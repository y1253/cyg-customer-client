import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

/**
 * step2 (2026-11-15, `nd.png`): a description on the Names tab is a link — its ledger rows
 * under this name. Plain text where there is nowhere to open it.
 */
export function DescriptionLink({
  description,
  onOpen,
  className,
  children,
}: {
  description: string
  onOpen?: (description: string) => void
  className?: string
  children: ReactNode
}) {
  const { t } = useTranslation(['names', 'common'])
  if (!onOpen) return <span className={className}>{children}</span>
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        onOpen(description)
      }}
      title={t('descriptions.linkTitle')}
      className={cn('max-w-full truncate text-left hover:text-brand hover:underline', className)}
    >
      {children}
    </button>
  )
}
