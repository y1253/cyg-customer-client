import { useMutation } from '@tanstack/react-query'
import { exchangePublicToken, markReconnected } from '@/api/bankFeeds'
import type { BookAuth } from '@/api/bookkeeping/book'

/** After Plaid Link: keep a new bank (`publicToken`) or mark a reconnected one (`itemId`). */
export function useFinishBankLink() {
  return useMutation({
    mutationFn: ({ auth, itemId, publicToken }: { auth: BookAuth; itemId?: number | null; publicToken: string }) =>
      itemId ? markReconnected(auth, itemId) : exchangePublicToken(auth, publicToken),
  })
}
