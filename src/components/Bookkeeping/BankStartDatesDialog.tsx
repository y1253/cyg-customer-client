import type { BankConnection } from '@/api/bankFeeds'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useClosingValue } from '@/hooks/useClosingValue'
import { StartDatesForm } from './StartDatesForm'

/**
 * The first day each shared account is filed into the books (step12). The accounts were
 * picked in Plaid Link; Plaid has no start date, so it is asked here. A new connection files
 * nothing until this is saved. Blank = all the history the bank gives (up to 2 years).
 */
export function BankStartDatesDialog({
  connection,
  onClose,
}: {
  connection: BankConnection | null
  onClose: () => void
}) {
  const shown = useClosingValue(connection)
  return (
    <Dialog open={!!connection} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        {shown && <StartDatesForm key={shown.id} connection={shown} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}
