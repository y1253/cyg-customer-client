import { useMutation } from '@tanstack/react-query'
import { createLinkToken, exchangePublicToken, markReconnected, type BankConnection } from '@/api/bankFeeds'
import { clearPendingLink, openPlaidLink, savePendingLink } from '@/lib/plaid-link'
import { useBook } from '@/hooks/useBook'
import { useAfterChange } from './useAfterChange'

/**
 * Opens Plaid Link and keeps the bank; the customer picks its accounts there (Account
 * Select). `itemId` = update mode on that bank: sign in again, or with `chooseAccounts`
 * pick its accounts again. Resolves with the connection, null when Link was closed.
 */
export function useConnectBank() {
  const book = useBook()
  const after = useAfterChange()
  return useMutation({
    mutationFn: async ({
      itemId,
      chooseAccounts = false,
    }: { itemId?: number; chooseAccounts?: boolean } = {}): Promise<BankConnection | null> => {
      const token = await createLinkToken(book.auth, itemId, chooseAccounts)
      savePendingLink({
        token,
        companyId: book.companyId,
        bookId: book.bookId,
        itemId,
        returnTo: window.location.pathname + window.location.search,
      })
      const publicToken = await openPlaidLink(token).finally(clearPendingLink)
      if (!publicToken) return null
      return itemId ? markReconnected(book.auth, itemId) : exchangePublicToken(book.auth, publicToken)
    },
    onSuccess: (connection) => {
      if (connection) void after()
    },
  })
}
