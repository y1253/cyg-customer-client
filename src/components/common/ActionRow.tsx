import type { ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ActionRowProps {
  icon: ReactNode
  title: string
  hint: string
  onClick?: () => void
  /** Shows a spinner instead of the icon and disables the row. */
  busy?: boolean
  /** `menu` only: the row's panel is open. */
  active?: boolean
  /** card = the AI bubble's hover card (round icon); menu = the documents menu (square icon, truncated text). */
  variant?: 'card' | 'menu'
  /** `card` only: the icon's colour. */
  tone?: 'brand' | 'navy' | 'green'
}

/** One row of a menu: an icon, what it does, and a line under it. */
export function ActionRow({ icon, title, hint, onClick, busy, active, variant = 'card', tone = 'brand' }: ActionRowProps) {
  const menu = variant === 'menu'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className={
        menu
          ? cn(
              'flex w-full min-w-0 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-muted',
              active && 'bg-muted',
            )
          : 'group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-muted/70 disabled:opacity-60'
      }
    >
      <span
        className={
          menu
            ? 'flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand'
            : cn(
                'flex size-9 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105',
                tone === 'brand' && 'bg-brand/10 text-brand',
                tone === 'navy' && 'bg-[#0B1C2C]/5 text-[#0B1C2C]',
                tone === 'green' && 'bg-emerald-50 text-emerald-700',
              )
        }
      >
        {busy ? <Loader2 className="size-4 animate-spin" /> : icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className={cn('block text-sm font-medium text-[#0B1C2C]', menu && 'truncate')}>{title}</span>
        <span className={cn('block text-xs text-muted-foreground', menu && 'truncate')}>{hint}</span>
      </span>
    </button>
  )
}
