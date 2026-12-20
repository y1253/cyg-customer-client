import { bookParams, http } from '../client'
import type { BookAuth } from './book'
import type { AccountType } from './reports'

/** One account of the fixed chart of accounts. */
/** One category a customer may pick: the fixed chart, plus their own (`custom`). */
export type ChartAccount = { name: string; type: AccountType; custom: boolean }

const json = (method: string, data: unknown) => ({ method, data })

/**
 * step8: merge account `from` into `into` — its rows, rules and (for two folders) statements.
 * step2: `name` = what the merged account is called (default `into`).
 */
export async function mergeAccounts(
  auth: BookAuth,
  values: { from: string; into: string; name?: string },
): Promise<void> {
  await http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/accounts/merge',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** step2: rename an account everywhere (rows, rules, its Bank feeds folder, the connected bank). */
export async function renameAccount(auth: BookAuth, values: { from: string; to: string }): Promise<void> {
  await http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/accounts/rename',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** A category of the customer's own, for when nothing in the list fits. */
export async function createAccount(
  auth: BookAuth,
  values: { name: string; type: AccountType },
): Promise<ChartAccount> {
  return http({
    method: 'POST',
    data: values,
    url: '/api/bookkeeping/accounts',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Move an account to another section of the chart / balance sheet; `type: null` puts it back. */
export async function setAccountType(
  auth: BookAuth,
  values: { account: string; type: AccountType | null },
): Promise<void> {
  await http({
    ...(values.type ? json('PUT', values) : json('DELETE', { account: values.account })),
    url: '/api/bookkeeping/accounts/type',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Set the currency a statement account's statements are converted from; `currency: null` = what each statement says. */
export async function setAccountCurrency(
  auth: BookAuth,
  values: { account: string; currency: string | null },
): Promise<void> {
  await http({
    ...(values.currency ? json('PUT', values) : json('DELETE', { account: values.account })),
    url: '/api/bookkeeping/accounts/currency',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** The fixed chart of accounts plus the customer's own — the categories a name can be given. */
export async function fetchAccounts(auth: BookAuth): Promise<ChartAccount[]> {
  return http({ url: '/api/bookkeeping/accounts', params: bookParams(auth), token: auth.token })
}
