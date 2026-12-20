import { ApiError, bookParams, http } from '../client'
import type { BookAuth } from './book'

/** What a payee is, from its category: income → customer, expense → supplier. */
export type NameType = 'CUSTOMER' | 'SUPPLIER' | 'OTHER'

/** One AI-read payee name on the Names tab. */
export type LedgerName = {
  name: string
  /** Its most frequent category. */
  category: string
  /** How many other categories its rows have. */
  otherCategories: number
  type: NameType
  rows: number
  /** What its rows add up to, as the bank moved it (splits included). */
  total: number
  /** The split rules picked for this name — none = the default. */
  agencyIds: number[]
  /** step9 (2026-11-19): its pick is one rule of a split group taken on its own. */
  agencyAlone: boolean
  /** The descriptions the AI put under this name. */
  descriptions: NameDescription[]
  /** step9: the "description contains …" rules that give rows this name. */
  followsContains?: Array<{ key: string; text: string; category: string | null; rows: number }>
  /** step9: this name's rows that are one-time exceptions from another name. */
  exceptionOf?: NameExceptionOf[]
  /** step9: its Names-tab group key (CUSTOMER | SUPPLIER | OTHER | g<id>). */
  group?: string
  /**
   * step11 part 6 (2026-11-29): the QuickBooks payee type it is linked to, and whether that
   * fixes its group (QuickBooks is on for the company — a Vendor stays a Supplier).
   */
  qboType?: string | null
  groupLocked?: boolean
  /** step2 (2026-11-09): the customer's own profile fields (phone, email, address, …). */
  fields?: NameField[]
  /** What an edit of this name saves under (a NAME rule with this key). */
  ruleKey: string
  /** The customer's own change behind this row — what "Reset to default" removes. */
  rule: NameRuleRef | null
  /**
   * The rows with NO payee name, listed as one name ("Unclarified name", Uncategorized). Nothing is stored;
   * each of its descriptions is assigned from `NamesData.unrecognized`.
   */
  unclarified?: true
}

export type NameRuleMatch = 'NAME' | 'DESCRIPTION' | 'CONTAINS'

export type NameRuleRef = { matchType: NameRuleMatch; matchKey: string }

/** Rows the AI found no payee name for, grouped by description. */
export type UnrecognizedName = {
  /** The description key — what an assignment saves under. */
  key: string
  /** One of the descriptions, as printed. */
  sampleDescription: string
  category: string
  otherCategories: number
  rows: number
  /** What its rows add up to. */
  total: number
  rule: NameRuleRef | null
}

/** "Every description that contains …" — the customer's own rule (step2). */
export type ContainsRule = {
  /** The text, as typed. */
  text: string
  /** What it is saved under — the `matchKey` an edit or a reset sends. */
  key: string
  name: string | null
  category: string | null
  /** Ledger rows whose description contains it now. */
  rows: number
}

export type NamesData = {
  names: LedgerName[]
  unrecognized: UnrecognizedName[]
  /** step9: only the category-only contains rules — the others sit inside their name. */
  containsRules: ContainsRule[]
  /** step9: the Names-tab groups — Suppliers, Customers, Other, then the customer's own. */
  groups?: NameGroup[]
  /**
   * step9 (2026-11-17, second request): each sub-name's descriptions, by sub-name id — a name
   * with sub-names is only a wrapper; its sub-names hold its descriptions.
   */
  subDescriptions?: Record<number, NameDescription[]>
  /** step9 (2026-11-17, third request): each sub-name's "description contains" rules, by id. */
  subContains?: Record<number, Array<{ key: string; text: string; category: string | null; rows: number }>>
  /** step12 (2026-11-20): each sub-name's rows that are exceptions from another name / sub-name, by id. */
  subExceptionOf?: Record<number, NameExceptionOf[]>
}

/** step2 (2026-11-09): what a name's profile field holds. */
export type NameFieldKind = 'PHONE' | 'EMAIL' | 'ADDRESS' | 'WEBSITE' | 'NOTE' | 'TEXT'

/** step2 (2026-11-09): one field of a name's profile; `label` may be '' (the kind's own label). */
export type NameField = { kind: NameFieldKind; label: string; value: string }

/** step9: a Names-tab group; `id` is set on one the customer made. */
export type NameGroup = { key: string; label: string; id?: number }

/** step9: a name whose rows' bank descriptions match the Names-tab search. */
export type NameSearchHit = { name: string; key: string; description: string }

/** How far an edit reaches: saved for the future, or only the rows changed now. */
export type EditScope = 'ALWAYS' | 'ONCE'

/** One link a rule save would take from another name (step2, the server's `LinkConflict`). */
export interface RuleConflictLink {
  matchType: 'DESCRIPTION' | 'CONTAINS'
  /** The description as printed, or the contained text as typed. */
  text: string
  /** The name it is linked to now. */
  name: string
}

/**
 * The 409 `RULE_CONFLICT` of a name rule save: the description (or text) is already linked
 * to another name. Saving again with `replace: true` moves it. Null for any other error
 * (a conflict with no links — two saves at once — is just its message).
 */
export function ruleConflictOf(error: unknown): RuleConflictLink[] | null {
  if (!(error instanceof ApiError) || error.status !== 409) return null
  const body = error.body as { code?: string; conflicts?: RuleConflictLink[] } | null
  if (body?.code !== 'RULE_CONFLICT' || !body.conflicts?.length) return null
  return body.conflicts
}

/** The shortest text a "description contains" rule may look for — the server's `CONTAINS_MIN`. */
export const CONTAINS_MIN = 3

/**
 * One description the AI put under a name, with the category its rows mostly have — and
 * (step9) its key, the customer's rule that ties it to the name, and its exceptions.
 */
export type NameDescription = {
  key?: string
  description: string
  category: string
  rows: number
  rule?: {
    id: number
    matchType: 'DESCRIPTION' | 'CONTAINS'
    matchKey: string
    text: string
    /** step9 (2026-11-17): a rule saved from a split files its rows under this sub-name. */
    subName?: string
  } | null
  /**
   * Rows of it changed ONE time — exceptions from this name, under the names they carry now.
   * step12 (2026-11-20): `category` = only their category changed (to this one); `split` =
   * splits named apart from their transaction.
   */
  exceptions?: Array<{ name: string; rows: number; category?: string; split?: true }>
}

/** step9: rows of a name / sub-name that are exceptions from another one ("exception from Walmart"). */
export interface NameExceptionOf {
  main: string
  key: string
  description: string
  rows: number
  /** step12 (2026-11-20): splits named apart from their transaction. */
  split?: true
}

export async function fetchNames(auth: BookAuth): Promise<NamesData> {
  return http({ url: '/api/bookkeeping/names', params: bookParams(auth), token: auth.token })
}

/**
 * The split rules of one name — the whole set. A rule added splits the name's existing rows now, once (and every
 * new row later); one removed leaves the splits it made.
 */
export async function setNameAgencies(
  auth: BookAuth,
  values: { name: string; agencyIds: number[]; alone?: boolean },
): Promise<NamesData> {
  return http({
    method: 'PUT',
    data: values,
    url: '/api/bookkeeping/names/agencies',
    params: bookParams(auth),
    token: auth.token,
  })
}

/**
 * Save the customer's own name and/or category. It is applied to their existing rows at
 * once and to every statement they upload from now on; null leaves that value as it is.
 */
export async function saveNameRule(
  auth: BookAuth,
  values: NameRuleRef & {
    name: string | null
    category: string | null
    scope: EditScope
    /** step2: take the description from the name it is linked to now (after a RULE_CONFLICT). */
    replace?: boolean
    /** step9 (2026-11-17, second request): DESCRIPTION — the sub-name of `name` its rows go under. */
    subNameId?: number | null
  },
): Promise<NamesData> {
  return http({
    method: 'PUT',
    data: values,
    url: '/api/bookkeeping/names/rule',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step9: names whose rows' bank descriptions contain `q`. */
/**
 * step11 (2026-11-23, user's request): one page of the Names tab, filtered and searched on the
 * server. The first page (offset 0) also carries `head`: the groups, chip counts, Unclarified
 * and the category-only rules.
 */
export type NamesHead = {
  groups: NameGroup[]
  /** ALL (Unclarified included), each group key, UNRECOGNIZED. */
  counts: Record<string, number>
  unclarified: LedgerName | null
  unrecognizedCount: number
  containsRules: ContainsRule[]
}

export type NamesPage = {
  names: LedgerName[]
  nextOffset: number | null
  total: number
  subNames: SubName[]
  subDescriptions: NonNullable<NamesData['subDescriptions']>
  subContains: NonNullable<NamesData['subContains']>
  subExceptionOf: NonNullable<NamesData['subExceptionOf']>
  /** Per name (lower-cased): the description keys the bank-description search found. */
  matches: Record<string, string[]>
  head?: NamesHead
}

export async function fetchNamesPage(
  auth: BookAuth,
  query: { filter: string; q: string },
  offset: number,
  limit = 40,
): Promise<NamesPage> {
  const params = new URLSearchParams({ filter: query.filter, offset: String(offset), limit: String(limit) })
  if (query.q) params.set('q', query.q)
  return http({ url: `/api/bookkeeping/names/page?${params}`, params: bookParams(auth), token: auth.token })
}

/** step11 (2026-11-23): the nameless descriptions — loaded only when the tab shows them. */
export async function fetchUnrecognized(auth: BookAuth, q: string): Promise<UnrecognizedName[]> {
  return http({
    url: `/api/bookkeeping/names/unrecognized${q ? `?q=${encodeURIComponent(q)}` : ''}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function searchNames(auth: BookAuth, q: string): Promise<NameSearchHit[]> {
  return http({
    url: `/api/bookkeeping/names/search?q=${encodeURIComponent(q)}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step9: put a name in a Names-tab group; null = back to following its category. */
export async function setNameGroup(
  auth: BookAuth,
  values: { name: string; group: string | null },
): Promise<NamesData> {
  return http({
    method: 'PUT',
    data: values,
    url: '/api/bookkeeping/names/group',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step2 (2026-11-09): a name's whole profile ([] clears it). A phone comes back in E.164. */
export async function setNameFields(
  auth: BookAuth,
  values: { name: string; fields: NameField[] },
): Promise<NamesData> {
  return http({
    method: 'PUT',
    data: values,
    url: '/api/bookkeeping/names/fields',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step9: the customer's own Names-tab groups ("Employees"). */
export async function saveNameGroup(
  auth: BookAuth,
  values: { id?: number; name: string },
): Promise<NamesData> {
  return http({
    method: values.id ? 'PATCH' : 'POST',
    data: { name: values.name },
    url: values.id ? `/api/bookkeeping/name-groups/${values.id}` : '/api/bookkeeping/name-groups',
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteNameGroup(auth: BookAuth, id: number): Promise<NamesData> {
  return http({
    method: 'DELETE',
    url: `/api/bookkeeping/name-groups/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/**
 * step9 (2026-11-17, third request): one end of a merge — a name, or a sub-name (`subId`).
 * `category` is only for the confirm text.
 */
export type MergeEnd = {
  name: string
  subId?: number
  category?: string
  /** step9 (2026-11-18): a name with sub-names — the merge lands on its sub-name of the same category. */
  wrapper?: boolean
}

/**
 * step8: merge name `from` into `into` (it takes `into`'s name, category and tax).
 * step9 (2026-11-17, third request): either end may be a sub-name.
 */
export async function mergeNames(auth: BookAuth, ends: { from: MergeEnd; into: MergeEnd }): Promise<NamesData> {
  const values = {
    ...(ends.from.subId ? { fromSubNameId: ends.from.subId } : { from: ends.from.name }),
    ...(ends.into.subId ? { intoSubNameId: ends.into.subId } : { into: ends.into.name }),
  }
  return http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/names/merge',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Drop the customer's own change: the rows go back to the default. */
export async function resetNameRule(auth: BookAuth, values: NameRuleRef): Promise<NamesData> {
  return http({
    method: 'DELETE',
    data: values,
    url: '/api/bookkeeping/names/rule',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step2 (2026-11-15): a sub-name of a name ("Walmart - Maintenance") with its own category. */
export interface SubName {
  id: number
  parent: string
  name: string
  category: string
  rows: number
  /** step9: Σ of its money (bank sign). */
  total: number
  /**
   * step9 part 3: every setting a name has. `group` null = its parent's; `renamed` = the
   * customer named it; `ownAgencies` = split by its own rules `agencyIds`, else by the parent's.
   */
  group: string | null
  fields: NameField[]
  renamed: boolean
  ownAgencies: boolean
  agencyIds: number[]
  /** step9 (2026-11-19): its pick is one rule of a split group taken on its own. */
  agencyAlone: boolean
  /** step9 (2026-11-17): it holds a split rule's splits ("Walmart - GST") — it can't be merged or dragged. */
  fromRule: boolean
  /** step11 part 6: its QuickBooks type (its own link, else its name's) and the group lock. */
  qboType?: string | null
  groupLocked?: boolean
}

/** step9 part 3: what a sub-name's settings save changes (absent = unchanged). */
export type SubNameSettings = {
  /** '' = back to "<parent> - <category>". */
  name?: string
  group?: string | null
  fields?: NameField[]
  /** null = follow the parent's split rules; [] = none. */
  agencyIds?: number[] | null
  /** step9 (2026-11-19): `agencyIds` is one rule of a split group picked on its own. */
  alone?: boolean
}

export async function setSubNameSettings(auth: BookAuth, id: number, body: SubNameSettings): Promise<void> {
  await http({
    method: 'PATCH',
    data: body,
    url: `/api/bookkeeping/sub-names/${id}/settings`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function fetchSubNames(auth: BookAuth): Promise<SubName[]> {
  return http({ url: '/api/bookkeeping/sub-names', params: bookParams(auth), token: auth.token })
}

export async function setSubNameCategory(auth: BookAuth, id: number, category: string): Promise<void> {
  await http({
    method: 'PATCH',
    data: { category },
    url: `/api/bookkeeping/sub-names/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step9 (2026-11-23): a sub-name moves under another name — only its parent changes. */
export async function setSubNameParent(auth: BookAuth, id: number, name: string): Promise<void> {
  await http({
    method: 'PATCH',
    data: { name },
    url: `/api/bookkeeping/sub-names/${id}/parent`,
    params: bookParams(auth),
    token: auth.token,
  })
}

export async function deleteSubName(auth: BookAuth, id: number): Promise<void> {
  await http({
    method: 'DELETE',
    url: `/api/bookkeeping/sub-names/${id}`,
    params: bookParams(auth),
    token: auth.token,
  })
}
