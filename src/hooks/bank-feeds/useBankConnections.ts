import { useEffect, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { BANK_FEEDS_KEY, fetchBankConnections, type BankConnection } from '@/api/bankFeeds'
import { useBook } from '@/hooks/useBook'
import { useInvalidateBookkeeping } from '@/hooks/useInvalidateBookkeeping'

/** Still bringing in its history, or syncing right now. */
function busy(c: BankConnection): boolean {
  // Waiting on the bank (`error` set) is not busy: the server keeps trying every 5 minutes.
  return c.status === 'ACTIVE' && (c.syncing || ((!c.historyDone || !c.lastSyncAt) && !c.error))
}

/**
 * The book's bank connections. While one is busy it polls, and every finished sync
 * refetches the whole book, so the statements appear without a reload.
 */
export function useBankConnections(enabled: boolean) {
  const book = useBook()
  const invalidateBook = useInvalidateBookkeeping()
  const q = useQuery({
    queryKey: book.key(BANK_FEEDS_KEY),
    queryFn: () => fetchBankConnections(book.auth),
    enabled: !!book.token && enabled,
    refetchInterval: (q) => (q.state.data?.some(busy) ? 15_000 : false),
  })

  const synced = useRef<Map<number, string | null> | null>(null)
  useEffect(() => {
    if (!q.data) return
    const now = new Map(q.data.map((c) => [c.id, c.lastSyncAt]))
    const before = synced.current
    synced.current = now
    if (before && [...now].some(([id, at]) => before.has(id) && before.get(id) !== at)) void invalidateBook()
  }, [q.data, invalidateBook])

  return q
}
