import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { useGroupDrop, type DraggedSubName } from '../name-drag'

/**
 * One filter chip above the list (All, a group, Split rules, Unrecognized). step2
 * (2026-11-09): a group's chip is also a drop target — drag a name onto "Customers" to move it.
 */
export function FilterChip({
  label,
  count,
  active,
  onClick,
  onDropName,
  onDropSub,
}: {
  label: string
  count: number
  active: boolean
  onClick: () => void
  onDropName?: (name: string) => void
  /** step9 (2026-11-17, third request): a sub-name dropped here joins the group. */
  onDropSub?: (sub: DraggedSubName) => void
}) {
  const { t } = useTranslation(['names', 'common'])
  const drop = useGroupDrop(onDropName, onDropSub)
  return (
    <button
      type="button"
      onClick={onClick}
      {...drop.props}
      title={onDropName ? t('filter.chipTitle', { label }) : undefined}
      className={cn(
        'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all',
        active ? 'bg-[#0B1C2C] text-white' : 'bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground',
        drop.over && 'scale-105 bg-brand text-white ring-2 ring-brand/40 ring-offset-1',
      )}
    >
      {label} <span className="opacity-70 tabular-nums">{count}</span>
    </button>
  )
}
