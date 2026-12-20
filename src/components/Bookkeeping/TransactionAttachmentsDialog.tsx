import type { LedgerTransaction } from '@/api/bookkeeping/ledger'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { TransactionAttachmentsBody } from './TransactionAttachmentsBody'

/**
 * A transaction's receipts, cheques and voice notes, from the paperclip in the ledger:
 * each file with what was read off it, "Use receipt items" to split the transaction by the
 * receipt's lines, "Remove" to take it off this transaction, and "Add a file".
 */
export function TransactionAttachmentsDialog({
  transaction,
  onOpenChange,
}: {
  transaction: LedgerTransaction | null
  onOpenChange: (open: boolean) => void
}) {
  const shown = useClosingValue(transaction)
  return (
    <Dialog open={!!transaction} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-4 sm:max-w-2xl">
        {shown && <TransactionAttachmentsBody key={shown.id} transaction={shown} />}
      </DialogContent>
    </Dialog>
  )
}
