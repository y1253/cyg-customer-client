import { cn } from '@/lib/utils'

export function Sign({ out }: { out: boolean }) {
  return <span className={cn('text-xs', out ? 'text-red-600' : 'text-emerald-700')}>{out ? '−' : '+'}</span>
}
