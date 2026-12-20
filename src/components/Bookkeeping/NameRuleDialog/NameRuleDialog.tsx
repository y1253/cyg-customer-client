import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { NameRuleForm } from './NameRuleForm'
import type { NameRuleTarget } from './types'

/**
 * Change a name and/or category — for a payee on the Names tab, a group of unrecognised
 * rows, or one ledger row. A name has ONE category: picking one moves every transaction of
 * that name, always. "Always / Only this row" is for the NAME only: every transaction with
 * this description (and every later statement), or just this one. A name, once there, can
 * be changed but not cleared; a row the AI could not name may stay "Unclarified name" and
 * still get its description's category. "Contains text" (step2) saves a CONTAINS rule
 * instead: every description holding the text (trimmed from this one) gets the name and/or
 * category, now and from now on.
 *
 * step12 (2026-11-20): a SPLIT opens this window too (it used to be edited in its cell): its
 * name "Only this transaction" / "Always", and a category other than its name's for "All
 * <name> rows" or "Only this, as a sub-name" — saved through `PATCH transactions/:id/split`.
 * A row under a sub-name ("Walmart - Rent") shows the sub-name and ITS settings; a name
 * with sub-names has no settings of its own (they live on its sub-names).
 */
export function NameRuleDialog({
  target,
  onOpenChange,
}: {
  target: NameRuleTarget | null
  onOpenChange: (open: boolean) => void
}) {
  const shown = useClosingValue(target)
  return (
    <Dialog open={!!target} onOpenChange={onOpenChange}>
      {/* step2 (2026-11-09): wide enough for every setting, never scrolls sideways. */}
      <DialogContent className="max-h-[90vh] overflow-x-hidden overflow-y-auto sm:max-w-xl">
        {/* Keyed so the form starts from the row's own values every time it opens. */}
        {shown && <NameRuleForm key={keyOf(shown)} target={shown} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function keyOf(t: NameRuleTarget): string {
  if (t.kind === 'name') return `n:${t.view.name}`
  if (t.kind === 'unrecognized') return `u:${t.view.key}`
  return `t:${t.view.key}`
}
