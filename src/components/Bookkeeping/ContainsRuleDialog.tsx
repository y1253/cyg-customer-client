import { type ContainsRule } from '@/api/bookkeeping/names'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { ContainsRuleForm } from './ContainsRuleForm'

/**
 * "Every description that contains …" (step2): a name and/or a category for every
 * transaction whose bank description holds the text, case-insensitive — now and on every
 * statement from now on. A rule for one exact description still wins over it. `rule` =
 * edit that one (its text is what it is saved under, so it stays as it is); null = a new one.
 */
export function ContainsRuleDialog({
  open,
  rule,
  onOpenChange,
}: {
  open: boolean
  rule: ContainsRule | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        {/* Always rendered: the popup unmounts once closed (resetting the form), and the fields
            stay until its exit animation ends. */}
        <ContainsRuleForm key={rule?.key ?? 'new'} rule={rule} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
