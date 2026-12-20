import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface ErrorTextProps {
  /** A failed query / mutation's error: its message is shown; nothing renders while it is empty. */
  error?: unknown
  /** What to show instead of `error` (always rendered). */
  children?: ReactNode
  size?: 'sm' | 'xs'
  className?: string
}

/** The red line under a form or list that says what went wrong. */
export function ErrorText({ error, children, size = 'sm', className }: ErrorTextProps) {
  if (children === undefined && !error) return null
  const text = children !== undefined ? children : error instanceof Error ? error.message : String(error)
  return <p className={cn(className, size === 'xs' ? 'text-xs' : 'text-sm', 'text-destructive')}>{text}</p>
}
