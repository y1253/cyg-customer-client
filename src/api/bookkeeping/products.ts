import { bookParams, http } from '../client'
import type { BookAuth } from './book'

/** Where a product's category came from: your own choice, the AI (remembered), or the transaction's. */
export type ProductSource = 'rule' | 'memory' | 'parent'

/** One item read off the customer's receipts (Products tab). */
export type Product = {
  itemKey: string
  name: string
  category: string
  source: ProductSource
  /** What the AI chose for it, null when it knows nothing. */
  suggested: string | null
  rows: number
  total: number
}

export async function fetchProducts(auth: BookAuth): Promise<Product[]> {
  return http({ url: '/api/bookkeeping/products', params: bookParams(auth), token: auth.token })
}

/**
 * Always put this item in this category: applied to the customer's existing rows of it at
 * once and to every receipt from now on.
 */
export async function saveProductRule(
  auth: BookAuth,
  values: { itemKey: string; category: string },
): Promise<Product[]> {
  return http({
    method: 'PUT',
    data: values,
    url: '/api/bookkeeping/products/rule',
    params: bookParams(auth),
    token: auth.token,
  })
}

/** Drop the customer's own category: the item goes back to the AI's / the transaction's. */
export async function resetProductRule(auth: BookAuth, values: { itemKey: string }): Promise<Product[]> {
  return http({
    method: 'DELETE',
    data: values,
    url: '/api/bookkeeping/products/rule',
    params: bookParams(auth),
    token: auth.token,
  })
}
