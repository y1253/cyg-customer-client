import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, Plus } from 'lucide-react'
import { type NameGroup } from '@/api/bookkeeping/names'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'
import { TypeDot } from './TypeDot'
import { OWN_GROUP_BADGE, TYPE_BADGE, isBuiltin } from './name-badges'

/**
 * step2 (2026-11-09): a name's group tag — click it to move the name to another group, or to
 * a new one, without opening the Edit dialog.
 */
export function GroupChip({
  name,
  group,
  label,
  groups,
  pending,
  onGroup,
  onNewGroup,
  locked,
}: {
  name: string
  group: string
  label: string
  groups: NameGroup[]
  pending: boolean
  onGroup: (key: string) => void
  onNewGroup: () => void
  /** step11 part 6: the QuickBooks type that fixes its group (no menu then). */
  locked?: string | null
}) {
  const { t } = useTranslation(['names', 'common'])
  if (locked)
    return (
      <span
        title={t('groupChip.fromQuickBooks', { type: locked })}
        className={cn(
          'inline-flex h-5 shrink-0 items-center gap-1 rounded-4xl px-2 text-xs font-medium',
          isBuiltin(group) ? TYPE_BADGE[group] : OWN_GROUP_BADGE,
        )}
      >
        {label}
        <span className="rounded bg-[#2CA01C]/15 px-1 text-[10px] text-[#2CA01C]">QB</span>
      </span>
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={pending}
        draggable={false}
        onMouseDown={(e) => e.stopPropagation()}
        title={t('groupChip.title', { name, label })}
        className={cn(
          'inline-flex h-5 shrink-0 cursor-pointer items-center gap-0.5 rounded-4xl px-2 text-xs font-medium transition-[filter] hover:brightness-95 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none',
          isBuiltin(group) ? TYPE_BADGE[group] : OWN_GROUP_BADGE,
        )}
      >
        {pending ? t('groupChip.moving') : label}
        <ChevronDown className="size-3 opacity-70" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-72 w-52 overflow-y-auto">
        {/* base-ui throws when a GroupLabel (DropdownMenuLabel) is not inside a Group. */}
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('groupChip.moveTo', { name })}</DropdownMenuLabel>
          {groups.map((g) => (
            <DropdownMenuItem key={g.key} onClick={() => onGroup(g.key)} className={cn(g.key === group && 'font-semibold')}>
              <TypeDot group={g.key} />
              <span className="min-w-0 flex-1 truncate">{g.label}</span>
              {g.key === group && <Check className="ml-auto size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onNewGroup} className="text-brand">
          <Plus className="size-4" /> {t('groupChip.newGroup')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
