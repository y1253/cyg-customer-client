import i18n, { currentLocale } from '@/i18n'
import { bookParams, http } from '../client'
import type { BookAuth } from './book'

/** step9 part 4 (2026-11-15): a split rule's direction — SALES = In (money received), PURCHASE = Out (money spent). */
export type TaxKind = 'SALES' | 'PURCHASE'

export type RateMode = 'PERCENT' | 'FIXED'

export type SplitRuleRate = {
  kind: TaxKind
  mode: RateMode
  /** PERCENT: a percent, 10 = 10% (included in the amount). */
  rate: number
  /** FIXED: the amount split out of each row. */
  amount: number | null
}

/**
 * step9 part 4: a SPLIT RULE (was "tax agency"; the API still says agencies). Picked for a name it splits the
 * name's rows once — the splits are regular splits afterwards.
 */
export type TaxAgency = {
  id: number
  name: string
  /** At most one per direction, In first. */
  rates: SplitRuleRate[]
  /** Where its splits post; null = the rule's own name. */
  category: string | null
  /** step9 (2026-11-18): whether it splits — for a rule in a group, its group's switch. */
  active: boolean
  /** step9 (2026-11-17): its split group; null = an individual rule. */
  groupId: number | null
}

/**
 * step9 (2026-11-17): a SPLIT GROUP — its rules run together on the same amount (one included denominator) and are
 * picked on a name as one. An individual rule cuts what the rules before it left.
 */
export type SplitGroup = {
  id: number
  name: string
  /** step9 (2026-11-18): its rules' on / off switch — a rule in a group has none of its own. */
  active: boolean
  /** Its live rules, oldest first. */
  agencyIds: number[]
}

export type TaxAgencyInput = Omit<TaxAgency, 'id' | 'rates'> & {
  rates: Array<{ kind: TaxKind; mode: RateMode; rate?: number; amount?: number }>
}

/** The customer's split rules. Which names they split is picked per NAME (Names tab). */
export type TaxSettings = {
  agencies: TaxAgency[]
  groups: SplitGroup[]
}

/** "In" / "Out" in the shown language. */
export const taxKindLabel = (kind: TaxKind): string => i18n.t(`books:taxKind.${kind}`)

/** The same labels as a map; read at call time, so they follow the language. */
export const TAX_KIND_LABEL: Record<TaxKind, string> = {
  get SALES() {
    return taxKindLabel('SALES')
  },
  get PURCHASE() {
    return taxKindLabel('PURCHASE')
  },
}

/** "In 5%" / "Out $2.00". */
export function rateLabel(r: SplitRuleRate): string {
  const value =
    r.mode === 'FIXED'
      ? i18n.t('books:rate.fixed', {
          amount: (r.amount ?? 0).toLocaleString(currentLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        })
      : i18n.t('books:rate.percent', { value: r.rate.toLocaleString(currentLocale(), { maximumFractionDigits: 3 }) })
  return `${taxKindLabel(r.kind)} ${value}`
}

export async function fetchTax(auth: BookAuth): Promise<TaxSettings> {
  return http({ url: '/api/bookkeeping/tax', params: bookParams(auth), token: auth.token })
}

/** The home currency the books are kept in, and the ones there are daily rates for. */
export type CurrencySettings = { home: string; currencies: string[] }

export async function fetchCurrency(auth: BookAuth): Promise<CurrencySettings> {
  return http({ url: '/api/bookkeeping/currency', params: bookParams(auth), token: auth.token })
}

export async function updateCurrency(auth: BookAuth, home: string): Promise<CurrencySettings> {
  return http({
    method: 'PUT',
    data: { home },
    url: '/api/bookkeeping/currency',
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function saveAgency(
  auth: BookAuth,
  values: Partial<TaxAgencyInput> & { id?: number },
): Promise<TaxAgency> {
  const { id, ...body } = values
  return http({
    method: id ? 'PATCH' : 'POST',
    data: body,
    url: id ? `/api/bookkeeping/agencies/${id}` : '/api/bookkeeping/agencies',
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteAgency(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/agencies/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step9 (2026-11-17): create (no id) or rename a split group. */
export async function saveSplitGroup(
  auth: BookAuth,
  values: { id?: number; name?: string; active?: boolean },
): Promise<SplitGroup> {
  const { id, ...body } = values
  return http({
    method: id ? 'PATCH' : 'POST',
    data: body,
    url: id ? `/api/bookkeeping/split-groups/${id}` : '/api/bookkeeping/split-groups',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Removes the group; its rules become individual rules and names keep them. */
export async function deleteSplitGroup(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/split-groups/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}
