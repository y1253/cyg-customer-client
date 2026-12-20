import { type LedgerTransaction } from '@/api/bookkeeping/ledger'
import { type LedgerName, type UnrecognizedName } from '@/api/bookkeeping/names'

/** What is being edited: a payee, a group of rows the AI could not name, or one ledger row. */
export type NameRuleTarget =
  | { kind: 'name'; view: LedgerName }
  | { kind: 'unrecognized'; view: UnrecognizedName }
  | { kind: 'transaction'; view: LedgerTransaction }
