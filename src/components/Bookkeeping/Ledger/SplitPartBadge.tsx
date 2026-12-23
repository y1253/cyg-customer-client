import { ChevronDown, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { SplitPart } from '@/api/bookkeeping/ledger'

/**
 * step8 (2026-12-22, request #43): "Part 2 of 3" on a row of an account's ledger that is one
 * part of a split; a click shows (or hides) the family's other parts.
 */
export function SplitPartBadge({ part, open, onToggle }: { part: SplitPart; open: boolean; onToggle: () => void }) {
  const { t: tr } = useTranslation('ledger')
  return (
    <button
      type="button"
      onClick={onToggle}
      title={open ? tr('table.partHideTitle') : tr('table.partShowTitle')}
      className="inline-flex w-fit shrink-0 items-center gap-0.5 rounded-md bg-violet-50 py-0.5 pr-1.5 pl-0.5 text-[11px] font-medium text-violet-700 ring-1 ring-violet-600/20 hover:bg-violet-100"
    >
      {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
      {tr('table.partOf', { index: part.index, count: part.count })}
    </button>
  )
}
