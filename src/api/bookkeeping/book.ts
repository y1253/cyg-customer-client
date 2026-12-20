/**
 * A bookkeeping call's credentials AND its book. step12c: `bookId` = one of the customer's
 * bookkeeping companies; `companyId` = a registered business's own book; neither = the
 * default book. Every `/api/bookkeeping` call sends `bookParams(auth)`, which adds the
 * param — the server's `BookScopeGuard` resolves (and checks) it.
 */
export type BookAuth = { token: string; companyId: number | null; bookId?: number | null }

/** A bookkeeping query key scoped to one book, so two books never share a cache entry. */
export function bookKey<K extends readonly unknown[]>(
  key: K,
  book: { bookId?: number | null; companyId: number | null },
) {
  return [
    ...key,
    book.bookId ? `book-${book.bookId}` : book.companyId !== null ? `company-${book.companyId}` : 'default',
  ] as const
}

/** React Query keys — one place, so every invalidation hits what the views read. */
export const STATEMENTS_KEY = ['bookkeeping', 'statements'] as const

export const TRANSACTIONS_KEY = ['bookkeeping', 'transactions'] as const

/** Prefix — the hook appends the period. */
export const REPORTS_KEY = ['bookkeeping', 'reports'] as const

export const TAX_KEY = ['bookkeeping', 'tax'] as const

export const CURRENCY_KEY = ['bookkeeping', 'currency'] as const

export const NAMES_KEY = ['bookkeeping', 'names'] as const

export const PRODUCTS_KEY = ['bookkeeping', 'products'] as const

export const ACCOUNTS_KEY = ['bookkeeping', 'accounts'] as const

export const ATTACHMENTS_KEY = ['bookkeeping', 'attachments'] as const

export const INTAKE_KEY = ['bookkeeping', 'intake'] as const
