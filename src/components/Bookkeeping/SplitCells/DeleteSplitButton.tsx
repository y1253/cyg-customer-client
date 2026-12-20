import { useTranslation } from 'react-i18next'
import { Trash2 } from 'lucide-react'
import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { useDeleteSplit } from '@/hooks/splits/useDeleteSplit'

/** Remove a split: what it took goes back to its transaction. */
export function DeleteSplitButton({ t }: { t: LedgerTransaction }) {
  const { t: tr } = useTranslation(['ledger', 'common'])
  const remove = useDeleteSplit()
  return (
    <button
      type="button"
      onClick={() => remove.mutate(t.id)}
      disabled={remove.isPending}
      title={tr('cells.removeSplitTitle')}
      className="inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-red-600 opacity-0 ring-1 ring-red-600/30 transition-opacity group-hover:opacity-100 hover:bg-red-50 focus-visible:opacity-100 [@media(hover:none)]:opacity-100"
    >
      <Trash2 className="size-3.5" />
      {tr('common:actions.remove')}
    </button>
  )
}
