import { NAMES_KEY } from '@/api/bookkeeping/book'

/** step2 (2026-11-15): under the names key, so every names refetch takes it along. */
export const SUB_NAMES_KEY = [...NAMES_KEY, 'sub'] as const
