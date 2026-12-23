import { Fragment, type ReactNode } from 'react'
import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import { useSplitFamily } from '@/hooks/ledger/useSplitFamily'

/**
 * step8 (2026-12-22, request #43): one split family opened from its "Part 2 of 3" badge in an
 * account's ledger — every part, in the family's order; the parts this account did not keep
 * come back `outside` (shown for reference). Until they arrive, the kept rows alone.
 */
export function ExpandedFamilyRows({
  topId,
  kept,
  render,
}: {
  topId: number
  kept: LedgerPageRow[]
  render: (t: LedgerPageRow, joined: boolean) => ReactNode
}) {
  const family = useSplitFamily(topId)
  const keptByKey = new Map(kept.map((t) => [t.key, t]))
  const rows = family.data?.length
    ? family.data.map((t) => keptByKey.get(t.key) ?? { ...t, outside: true })
    : kept
  return (
    <>
      {rows.map((t, i) => (
        <Fragment key={t.key}>{render(t, i < rows.length - 1)}</Fragment>
      ))}
    </>
  )
}
