import { useTranslation } from 'react-i18next'
import type { useTableControls, SortState } from '@/lib/table-sort'
import { fmtDate } from './ledger-columns'

interface LedgerFilterChipsProps {
  account?: string | null
  onClearAccount?: () => void
  name?: string | null
  onClearName?: () => void
  subName: { id: number; name: string } | null
  onClearSubName?: () => void
  description: string | null
  onClearDescription?: () => void
  from: string | null
  to: string | null
  onClearRange?: () => void
  focusId?: number | null
  onClearFocus?: () => void
  controls: ReturnType<typeof useTableControls>
  defaultSort: SortState | null
}

/** What limits the ledger now — each chip clears its own; "Clear filters" resets the column filters and the order. */
export function LedgerFilterChips({
  account,
  onClearAccount,
  name,
  onClearName,
  subName,
  onClearSubName,
  description,
  onClearDescription,
  from,
  to,
  onClearRange,
  focusId,
  onClearFocus,
  controls,
  defaultSort,
}: LedgerFilterChipsProps) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  return (
    <>
      {account && (
        <button
          type="button"
          onClick={onClearAccount}
          className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryAccount')}
        >
          {account} ✕
        </button>
      )}
      {name && (
        <button
          type="button"
          onClick={onClearName}
          className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryName')}
        >
          {name} ✕
        </button>
      )}
      {subName && (
        <button
          type="button"
          onClick={onClearSubName}
          className="max-w-full shrink-0 truncate rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryRowOfName')}
        >
          {subName.name} ✕
        </button>
      )}
      {description && (
        <button
          type="button"
          onClick={onClearDescription}
          className="max-w-full shrink-0 truncate rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryDescription')}
        >
          “{description}” ✕
        </button>
      )}
      {(from || to) && (
        <button
          type="button"
          onClick={onClearRange}
          className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryDate')}
        >
          {from && to
            ? `${fmtDate(from)} – ${fmtDate(to)}`
            : from
              ? tr('common:period.from', { date: fmtDate(from) })
              : tr('common:period.upTo', { date: fmtDate(to) })}{' '}
          ✕
        </button>
      )}
      {(controls.activeCount > 0 || controls.sort?.key !== defaultSort?.key || controls.sort?.dir !== defaultSort?.dir) && (
        <button
          type="button"
          onClick={() => {
            controls.clearFilters()
            controls.setSort(defaultSort)
          }}
          className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-xs font-medium whitespace-nowrap text-muted-foreground hover:bg-muted/70 hover:text-foreground"
          title={tr('table.resetTitle')}
        >
          {controls.activeCount > 0
            ? tr('table.clearFilters', { count: controls.activeCount })
            : tr('table.resetOrder')}
        </button>
      )}
      {focusId != null && (
        <button
          type="button"
          onClick={onClearFocus}
          className="shrink-0 rounded-full bg-brand/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-brand hover:bg-brand/15"
          title={tr('table.showEveryTransaction')}
        >
          {tr('table.oneTransaction')}
        </button>
      )}
    </>
  )
}
