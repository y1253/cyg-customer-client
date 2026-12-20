

/** step11 (2026-11-23): the tabs of a book page — each one is its own URL. */
export const BOOK_VIEWS = [
  'statements',
  'ledger',
  'communications',
  'accounts',
  'income',
  'balance',
  'names',
  'products',
  'schedules',
] as const

export type BookView = (typeof BOOK_VIEWS)[number]
