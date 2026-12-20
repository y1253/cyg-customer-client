import { useTranslation } from 'react-i18next'
import { Pencil, Search, Trash2 } from 'lucide-react'
import { type NameGroup } from '@/api/bookkeeping/names'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { type DraggedSubName } from '../name-drag'
import { FilterChip } from './FilterChip'
import type { Filter } from './Names'

interface NamesFilterBarProps {
  query: string
  setQuery: (q: string) => void
  groups: NameGroup[]
  count: (f: Filter) => number
  filter: Filter
  setFilter: (f: Filter) => void
  dropOnGroup: (key: string) => (name: string) => void
  dropSubOnGroup: (key: string) => (dragged: DraggedSubName) => void
  /** The customer's own group the filter shows, if any. */
  ownGroup: NameGroup | undefined
  onRenameGroup: () => void
  onRemoveGroup: () => void
  removing: boolean
}

/** The search box and the filter chips (All, each group, split rules, unrecognized) — a name or sub-name dropped on a group chip joins it; an own group is renamed / removed here. */
export function NamesFilterBar({ query, setQuery, groups, count, filter, setFilter, dropOnGroup, dropSubOnGroup, ownGroup, onRenameGroup, onRemoveGroup, removing }: NamesFilterBarProps) {
  const { t } = useTranslation(['names', 'common'])
  return (
    <div className="flex flex-col gap-3 border-b px-5 py-3 sm:flex-row sm:items-center">
      <div className="relative w-full shrink-0 sm:w-72">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('tab.search')}
          className="h-9 pl-9"
        />
      </div>
      <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:thin]">
        {[
          { id: 'ALL', label: t('filter.all') },
          ...groups.map((g) => ({ id: g.key, label: g.label })),
          { id: 'AGENCY', label: t('filter.splitRules') },
          { id: 'UNRECOGNIZED', label: t('filter.unrecognized') },
        ].map((f) => (
          <FilterChip
            key={f.id}
            label={f.label}
            count={count(f.id)}
            active={filter === f.id}
            onClick={() => setFilter(f.id)}
            onDropName={groups.some((g) => g.key === f.id) ? dropOnGroup(f.id) : undefined}
            onDropSub={groups.some((g) => g.key === f.id) ? dropSubOnGroup(f.id) : undefined}
          />
        ))}
        {/* step9 (2026-11-23): an own group is renamed / removed here (its section header is gone). */}
        {ownGroup && (
          <span className="flex shrink-0 items-center gap-0.5">
            <Button
              variant="ghost"
              size="icon-xs"
              title={t('tab.renameGroup', { group: ownGroup.label })}
              onClick={onRenameGroup}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              title={t('tab.removeGroup', { group: ownGroup.label })}
              className="text-muted-foreground hover:text-destructive"
              disabled={removing}
              onClick={onRemoveGroup}
            >
              <Trash2 />
            </Button>
          </span>
        )}
      </div>
    </div>
  )
}
