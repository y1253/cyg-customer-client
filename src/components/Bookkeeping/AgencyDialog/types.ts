import { type RateMode, type TaxKind } from '@/api/bookkeeping/tax'

export const KINDS: TaxKind[] = ['SALES', 'PURCHASE']

/** One direction of a rule as typed; a blank value = the rule does not take that side. */
export type RateForm = { mode: RateMode; value: string }

/** The rule being typed. */
export type RuleForm = { name: string; rates: Record<TaxKind, RateForm> }
