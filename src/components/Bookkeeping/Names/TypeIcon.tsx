import { Users } from 'lucide-react'
import { type NameType } from '@/api/bookkeeping/names'
import { cn } from '@/lib/utils'
import { OWN_GROUP_BADGE, TYPE_BADGE, TYPE_ICON, isBuiltin } from './name-badges'

export function TypeIcon({ type }: { type: NameType | 'AGENCY' | string }) {
  const Icon = isBuiltin(type) || type === 'AGENCY' ? TYPE_ICON[type as NameType | 'AGENCY'] : Users
  const badge = isBuiltin(type) || type === 'AGENCY' ? TYPE_BADGE[type as NameType | 'AGENCY'] : OWN_GROUP_BADGE
  return (
    <span className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', badge)}>
      <Icon className="size-4" />
    </span>
  )
}
