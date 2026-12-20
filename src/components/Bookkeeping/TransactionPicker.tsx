import type { Attachment } from '@/api/attachments'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { TransactionPickerBody } from './TransactionPickerBody'

/**
 * Choose the transaction an attachment belongs to. Transactions only (no splits, tax lines
 * or starting balances); the ones whose amount and date are closest to what was read come first.
 */
export function TransactionPicker({
  attachment,
  onOpenChange,
  onPick,
  pending,
}: {
  attachment: Attachment | null
  onOpenChange: (open: boolean) => void
  onPick: (transactionId: number) => void
  pending?: boolean
}) {
  const shown = useClosingValue(attachment)
  return (
    <Dialog open={!!attachment} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] flex-col gap-4 sm:max-w-2xl">
        {shown && <TransactionPickerBody key={shown.id} attachment={shown} onPick={onPick} pending={pending} />}
      </DialogContent>
    </Dialog>
  )
}
