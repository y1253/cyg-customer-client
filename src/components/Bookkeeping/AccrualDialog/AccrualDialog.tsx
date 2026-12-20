import type { LedgerPageRow } from '@/api/bookkeeping/ledger'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { AccrualForm } from './AccrualForm'

/**
 * step8 (2026-12-17): "Add accrual" — an invoice / estimate (receivable) or a bill / purchase order (payable)
 * added by hand. It lands in the ledger against "<party> - Receivable|Payable" instead of a bank account and
 * splits like any row. `accrual` = edit that row (its type stays); null = a new one.
 * step8 (2026-12-18, requests #25 / #26): only the TYPE and the NAME are asked — the row starts today at $0.00
 * and its date, amount, category, description and the customer's own columns are filled in on the ledger. The
 * customer can add types of their own (a name, receivable or payable, affects the books or not).
 */
export function AccrualDialog({
  open,
  accrual,
  onOpenChange,
}: {
  open: boolean
  accrual: LedgerPageRow | null
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <AccrualForm key={accrual?.id ?? 'new'} accrual={accrual} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
