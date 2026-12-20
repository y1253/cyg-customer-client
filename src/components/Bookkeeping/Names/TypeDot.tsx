import { cn } from '@/lib/utils'
import { OWN_GROUP_BADGE, TYPE_BADGE, isBuiltin } from './name-badges'

/** The small colour dot of a group in menus. */
export function TypeDot({ group }: { group: string }) {
  return (
    <span
      className={cn('size-2.5 shrink-0 rounded-full', isBuiltin(group) ? TYPE_BADGE[group] : OWN_GROUP_BADGE)}
      aria-hidden
    />
  )
}
