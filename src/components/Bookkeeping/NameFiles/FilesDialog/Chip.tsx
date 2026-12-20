import { cn } from '@/lib/utils'
import type { Bucket } from './types'

export function Chip({
  active,
  tone,
  onClick,
  children,
}: {
  active: boolean
  tone?: Bucket
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full px-3 py-1 text-xs font-medium ring-1 transition-colors',
        active
          ? tone === 'ERROR'
            ? 'bg-red-600 text-white ring-red-600'
            : tone === 'RELATED'
              ? 'bg-emerald-600 text-white ring-emerald-600'
              : 'bg-[#0B1C2C] text-white ring-[#0B1C2C]'
          : 'bg-white text-muted-foreground ring-black/10 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}
