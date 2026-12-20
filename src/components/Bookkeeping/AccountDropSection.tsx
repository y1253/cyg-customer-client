import type { ReactNode } from 'react'
import type { AccountType } from '@/api/bookkeeping/reports'
import { cn } from '@/lib/utils'
import { useDropTarget } from './account-move'

/**
 * A section (Assets, Liabilities…) that takes an account dropped on it: drag a row from
 * one section to another to move the account there (`onMove`). Highlighted while a row is
 * over it.
 */
export function AccountDropSection({
  type,
  onMove,
  className,
  children,
}: {
  type: AccountType
  onMove?: (account: string, type: AccountType) => void
  className?: string
  children: ReactNode
}) {
  const drop = useDropTarget(type, onMove)
  return (
    <div
      className={cn(className, 'rounded-lg transition-colors', drop.over && 'bg-brand/5 ring-2 ring-brand/30')}
      {...drop.props}
    >
      {children}
    </div>
  )
}
