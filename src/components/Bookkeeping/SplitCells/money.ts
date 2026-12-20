import type { LedgerTransaction } from '@/api/bookkeeping/ledger'

/** Money out: by an accrual's type (a $0.00 bill is still money out), else by the sign. */
export const moneyOut = (t: LedgerTransaction) =>
  t.accrual ? t.accrual.type === 'BILL' || t.accrual.type === 'PURCHASE_ORDER' : t.amount < 0
