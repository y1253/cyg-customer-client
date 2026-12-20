import { useQuery } from '@tanstack/react-query'
import { fetchStatementChat, STATEMENT_CHAT_KEY } from '@/api/assistant'
import { useBook } from '@/hooks/useBook'

/** step8: the "Ask AI" thread about one statement we could not read. */
export function useStatementChat(statementId: number) {
  const book = useBook()
  return useQuery({
    queryKey: book.key([...STATEMENT_CHAT_KEY, statementId]),
    queryFn: () => fetchStatementChat(book.auth, statementId),
    enabled: !!book.token,
  })
}
